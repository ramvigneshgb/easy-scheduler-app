'use client';

import { useState, useEffect, useRef } from 'react'; 
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useEvents } from '@/context/EventContext'; // <-- IMPORT GLOBAL CONTEXT

import { WavyBackground } from "@/components/wavy-background";
import { MicrophoneButton } from "@/components/ui/MicrophoneButton"; 
import { ChatInput } from "@/components/ui/ChatInput"; // <-- THIS IS THE TYPO I FIXED

import { parseCommand } from '@/lib/assistant'; 
import { parse } from 'chrono-node'; 

// --- Helper Function: Checks if a date is today ---
const isToday = (someDate) => {
  const today = new Date();
  return someDate.getDate() == today.getDate() &&
         someDate.getMonth() == today.getMonth() &&
         someDate.getFullYear() == today.getFullYear();
};

// --- Helper Function: Converts "15 minutes" to milliseconds ---
const parsePreReminderToMs = (preReminderText) => {
  const match = preReminderText.toLowerCase().match(/(\d+)\s+(minute|minutes|hour|hours|day|days)/);
  if (!match) return 0;
  const value = parseInt(match[1]);
  const unit = match[2];
  if (unit.startsWith('minute')) return value * 60 * 1000;
  if (unit.startsWith('hour')) return value * 60 * 60 * 1000;
  if (unit.startsWith('day')) return value * 24 * 60 * 60 * 1000;
  return 0;
};


export default function Home() {
  // --- Get GLOBAL state from context ---
  const { 
    scheduledEvents, 
    firedReminders, 
    addEvents, 
    markReminderAsFired 
  } = useEvents();

  // --- State for our UI (Page-specific) ---
  const [chatEvents, setChatEvents] = useState([]); 
  const [isAlarmRinging, setIsAlarmRinging] = useState(false);
  const [amplitude, setAmplitude] = useState(0);

  // --- State for our "Memory" (Page-specific) ---
  const [conversationState, setConversationState] = useState(null);
  const [pendingEvent, setPendingEvent] = useState(null);

  // --- Our custom hooks (Page-specific) ---
  const { speak, isSpeaking } = useSpeechSynthesis();
  const { 
    text: speechText, 
    isListening, 
    startListening, 
    stopListening, 
    hasSupport, 
    clearText 
  } = useSpeechRecognition();

  // --- Refs (Page-specific) ---
  const alarmAudioRef = useRef(null);
  const eventsRef = useRef(scheduledEvents);
  const firedRef = useRef(firedReminders);
  const isSpeakingRef = useRef(isSpeaking);

  // --- Sync State to Refs ---
  useEffect(() => {
    eventsRef.current = scheduledEvents;
  }, [scheduledEvents]);

  useEffect(() => {
    firedRef.current = firedReminders;
  }, [firedReminders]);

  useEffect(() => {
    isSpeakingRef.current = isSpeaking; 
  }, [isSpeaking]);


  // --- The ORIGINAL, WORKING "Alarm Clock" Timer ---
  useEffect(() => {
    const intervalId = setInterval(() => {
      if (isSpeakingRef.current || isAlarmRinging) {
        return;
      }

      const now = new Date();
      let eventToFire = null;

      for (const event of eventsRef.current) {
        const eventTime = new Date(event.date);
        
        if (eventTime <= now && !firedRef.current.has(event.id)) {
          eventToFire = event;
          break;
        }
      }

      if (eventToFire) {
        console.log("🔔 Firing Reminder:", eventToFire.title, "Category:", eventToFire.category);
        
        try {
          new Notification("Easy Scheduler Reminder", {
            body: eventToFire.title,
            icon: "/favicon.ico"
          });
        } catch(e) { console.warn("Notification failed", e); }


        if (eventToFire.category === 'ALARM') { 
          if (alarmAudioRef.current) {
            alarmAudioRef.current.play();
            setIsAlarmRinging(true); // Show the "Stop" button
          }
        } else {
          speak(`This is your reminder for: ${eventToFire.title}`);
        }
        
        // --- GLOBAL CONTEXT CALL ---
        markReminderAsFired(eventToFire.id);
      }
      
    }, 1000); // Check every 1 second

    return () => clearInterval(intervalId);

  }, [speak, isAlarmRinging, markReminderAsFired]); // Added context function


  // --- Notification Permission Hook ---
  useEffect(() => {
    if (!("Notification" in window)) {
      console.error("This browser does not support desktop notification");
    } else if (Notification.permission === "granted") {
      console.log("Notification permission already granted.");
    } else if (Notification.permission !== "denied") {
      Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
          console.log("Notification permission granted!");
        }
      });
    }
  }, []); // Runs once

  // --- This is the FINAL step of any conversation ---
  const finalizeEvent = ({ title, date, category, preReminderDate, preReminderType, preReminderText }) => {
    
    const mainEvent = {
      id: new Date().getTime(), 
      title: title,
      date: date.toISOString(),
      category: category, 
      user_id: "ramvigneshgb"
    };

    let eventsToAdd = [mainEvent];
    let responseText = `Okay, scheduling "${title}" for ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}.`;

    if (preReminderDate) {
      const preReminderEvent = {
        id: new Date().getTime() + 1, 
        title: `Pre-Reminder: ${title}`,
        date: preReminderDate.toISOString(),
        category: preReminderType === 'ALARM' ? 'ALARM' : 'EVENT', 
        user_id: "ramvigneshgb"
      };
      
      mainEvent.preReminderText = preReminderText;
      mainEvent.preReminderType = preReminderType;
      
      eventsToAdd.push(preReminderEvent);
      
      responseText += ` I'll remind you ${preReminderText} ${preReminderType === 'ALARM' ? 'with an alarm' : 'with a voice reminder'}.`;
    }

    // --- GLOBAL CONTEXT CALL ---
    addEvents(eventsToAdd); 
    
    setConversationState(null); 
    setPendingEvent(null);
    return responseText;
  };

  // --- This is the MAIN "Brain" that handles all commands ---
  const handleTranscript = (transcript) => {
    if (!transcript || isSpeaking) return; 
    
    const userMessage = { id: new Date().getTime(), text: transcript, type: 'user' };
    setChatEvents((prevEvents) => [...prevEvents, userMessage]); 
    
    let responseText = ""; 
    let userMessageText = transcript;
    let shouldAddUserMessage = true;

    // ... (All your original conversation logic is identical) ...
    if (conversationState === 'WAITING_FOR_TIME') {
      const results = parse(transcript, new Date(), { forwardDate: true }); 
      if (results.length > 0 && pendingEvent) {
        const { title, category } = pendingEvent;
        const eventDate = results[0].start.date();
        
        responseText = `Okay, scheduling "${title}" for ${eventDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}. Would you like a pre-reminder?`;
        setConversationState('WAITING_FOR_PRE_REMINDER_PROMPT');
        setPendingEvent({ title, category, date: eventDate }); 
      } else {
        responseText = "Sorry, I was expecting a time. Can you please say that again?";
        shouldAddUserMessage = false;
      }

    } else if (conversationState === 'WAITING_FOR_PRE_REMINDER_PROMPT') {
      const answer = transcript.toLowerCase();
      if (answer.includes("no") || answer.includes("don't")) {
        responseText = finalizeEvent(pendingEvent);
      } else {
        responseText = "Got it. How long before?";
        setConversationState('WAITING_FOR_PRE_REMINDER_TIME');
      }

    } else if (conversationState === 'WAITING_FOR_PRE_REMINDER_TIME') {
      const preReminderText = transcript; 
      const preReminderMs = parsePreReminderToMs(preReminderText);
      
      if (preReminderMs > 0 && pend-ingEvent) {
        const preReminderDate = new Date(pendingEvent.date.getTime() - preReminderMs);

        responseText = "Okay. Should that be a voice reminder or an alarm?";
        setConversationState('WAITING_FOR_PRE_REMINDER_TYPE');
        setPendingEvent(prev => ({ ...prev, preReminderDate, preReminderText })); 
      } else {
        responseText = "Sorry, I didn't understand that time. How long before?";
      }

    } else if (conversationState === 'WAITING_FOR_PRE_REMINDER_TYPE') {
      const answer = transcript.toLowerCase();
      let preReminderType = 'VOICE'; // Default
      
      if (answer.includes("alarm")) {
        preReminderType = 'ALARM';
      }
      
      responseText = finalizeEvent({ ...pendingEvent, preReminderType });

    } else {
      // --- NO "MEMORY"? Parse a new command. ---
      const command = parseCommand(transcript);
      switch (command.intent) {
        case 'SCHEDULE_EVENT_WITH_TIME': {
          const { title, date, category, preReminderDate, preReminderText } = command.entities;
          
          if (preReminderDate) {
            responseText = "Got it. Should that pre-reminder be a voice reminder or an alarm?";
            setConversationState('WAITING_FOR_PRE_REMINDER_TYPE');
            setPendingEvent({ title, date, category, preReminderDate, preReminderText });
          } else {
            const readableDate = new Date(date).toLocaleString('en-US', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
            responseText = `Okay, scheduling "${title}" for ${readableDate}. Would you like a pre-reminder?`;
            setConversationState('WAITING_FOR_PRE_REMINDER_PROMPT');
            setPendingEvent({ title, date, category });
          }
          break;
        }
        case 'SCHEDULE_EVENT_NO_TIME': {
          const { title, category } = command.entities;
          responseText = `I can schedule "${title}", what time should that be?`;
          setConversationState('WAITING_FOR_TIME');
          setPendingEvent({ title, category });
          break;
        }
        case 'GREETING':
          responseText = "Hello! How can I help you schedule your day?";
          break;
        case 'UNKNOWN':
        default:
          responseText = "Sorry, I didn't understand that. Can you please try again?";
          shouldAddUserMessage = false;
          break;
      }
    }
    
    if (shouldAddUserMessage && responseText !== "") {
    } else if (!shouldAddUserMessage) {
      setChatEvents((prevEvents) => prevEvents.slice(0, -1)); 
    }
    const assistantMessage = {
      id: new Date().getTime() + 1, 
      text: responseText,
      type: 'assistant'
    };
    setChatEvents((prevEvents) => [...prevEvents, assistantMessage]); 
    speak(responseText);
  };
  
  // --- This stops the looping alarm ---
  const stopAlarm = () => {
    if (alarmAudioRef.current) {
      alarmAudioRef.current.pause(); 
      alarmAudioRef.current.currentTime = 0; 
    }
    setIsAlarmRinging(false); 
  };

  // --- This gets the amplitude from the mic button ---
  const handleAmplitudeChange = (newAmplitude) => {
    setAmplitude(newAmplitude);
  };

  return (
    <WavyBackground
      className="z-0 max-w-none h-full"
      waveOpacity={0.5}
      amplitude={amplitude} // Pass amplitude to background
    >
      <audio ref={alarmAudioRef} src="/iphone_alarm.mp3" preload="auto" loop />

      {isAlarmRinging && (
        <div className="absolute inset-0 z-50 bg-black/70 flex flex-col items-center justify-center">
          <p className="text-4xl text-white font-bold mb-8">Alarm!</p>
          <button
            onClick={stopAlarm}
            className="px-8 py-4 bg-red-600 text-white text-2xl font-bold rounded-lg hover:bg-red-700"
          >
            Stop
          </button>
        </div>
      )}

      {/* --- Main App UI (All original) --- */}
      <div className="h-full flex flex-col items-center justify-center">
        
        <p className="text-2xl md:text-4xl lg:text-7xl text-white font-bold inter-var text-center">
          Easy Scheduler
        </p>
        
        <p className="text-base md:text-lg mt-4 text-white font-normal inter-var text-center">
          Your personal voice assistant.
        </p>

        <div className="mt-12">
          <MicrophoneButton 
            onTranscript={handleTranscript} 
            onAmplitudeChange={handleAmplitudeChange}
            disabled={isSpeaking || isAlarmRinging}
          />
        </div>

        <div className="mt-12 w-full max-w-4xl flex flex-col gap-4">
          
          <div className="w-full flex flex-col md:flex-row gap-4">
            
            <div className="flex-1 bg-white/10 p-4 rounded-lg backdrop-blur-sm h-64 overflow-y-auto">
              <h3 className="text-lg font-semibold text-white mb-2">Conversation Log</h3>
              <ul className="flex flex-col space-y-2">
                {chatEvents.length === 0 && (
                  <p className="text-sm text-white/50 text-center">Click the mic or type to start.</p>
                )}
                {chatEvents.map((event) => (
                  <li 
                    key={event.id}
                    className={`p-3 rounded-lg max-w-[80%]
                      ${event.type === 'user' 
                        ? 'bg-blue-600 self-end'
                        : 'bg-gray-700 self-start'
                      }
                    `}
                  >
                    <p className="text-white">{event.text}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* --- "Today's Schedule" (Now reads from GLOBAL context) --- */}
            <div className="flex-1 bg-white/10 p-4 rounded-lg backdrop-blur-sm h-64 overflow-y-auto">
              <h3 className="text-lg font-semibold text-white mb-2">Today's Schedule</h3>
              <ul className="text-white/80">
                
                {scheduledEvents.filter(event => isToday(new Date(event.date))).length === 0 && (
                  <p className="text-sm text-white/50 text-center">You have no events for today.</p>
                )}

                {scheduledEvents
                  .filter(event => isToday(new Date(event.date)))
                  .sort((a, b) => new Date(a.date) - new Date(b.date))
                  .map((event) => (
                    <li key={event.id} className="border-b border-white/20 py-2">
                      <p className={`font-bold ${firedReminders.has(event.id) ? 'line-through text-white/50' : ''}`}>
                        {event.title}
                      </p> 
                      <p className={`text-sm text-white/70 ${firedReminders.has(event.id) ? 'line-through' : ''}`}>
                        {new Date(event.date).toLocaleString('en-US', { timeStyle: 'short' })}
                      </p>
                      {event.preReminderText && (
                        <p className="text-xs text-blue-300">
                          Pre-Reminder: {event.preReminderText} ({event.preReminderType === 'ALARM' ? 'Alarm' : 'Voice'})
                        </p>
                      )}
                    </li>
                  ))}
              </ul>
            </div>
          </div>
          
          <div className="w-full">
            <ChatInput 
              onSend={handleTranscript} 
              disabled={isSpeaking || isAlarmRinging} 
            />
          </div>

        </div>
      </div>
    </WavyBackground>
  );
}