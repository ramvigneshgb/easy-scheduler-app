'use client';

// All our necessary React hooks
import { useState, useEffect, useRef } from 'react'; 

// Our custom hooks (Ears and Mouth)
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';

// Our UI Components
import { WavyBackground } from "@/components/wavy-background";
import { MicrophoneButton } from "@/components/ui/MicrophoneButton"; 
import { ChatInput } from "@/components/ui/ChatInput"; 

// Our "Brain" (Parsers)
import { parseCommand } from '@/lib/assistant'; 
import { parse } from 'chrono-node'; 

// --- Helper Function: Checks if a date is today ---
const isToday = (someDate) => {
  const today = new Date();
  return someDate.getDate() == today.getDate() &&
         someDate.getMonth() == today.getMonth() &&
         someDate.getFullYear() == today.getFullYear();
};

// --- Helper Function: Creates the confirmation message ---
const getConfirmationMessage = (title, date, category, preReminderText, preReminderType) => {
  const timeString = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  if (category === 'ALARM') {
    return `Okay, setting your alarm for ${timeString}.`;
  }
  
  let baseMessage = `Okay, scheduling "${title}" for ${timeString}.`;
  
  if (preReminderText) {
    baseMessage += ` I'll remind you ${preReminderText} ${preReminderType === 'ALARM' ? 'with an alarm' : 'with a voice reminder'}.`;
  }
  
  return baseMessage;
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
  // --- State for our UI ---
  const [chatEvents, setChatEvents] = useState([]); 
  const [scheduledEvents, setScheduledEvents] = useState([]); 
  const [firedReminders, setFiredReminders] = useState(new Set());
  const [isAlarmRinging, setIsAlarmRinging] = useState(false);
  const [amplitude, setAmplitude] = useState(0);

  // --- State for our "Memory" ---
  const [conversationState, setConversationState] = useState(null);
  const [pendingEvent, setPendingEvent] = useState(null);

  // --- Our custom hooks ---
  const { speak, isSpeaking } = useSpeechSynthesis();
  const { 
    text: speechText, 
    isListening, 
    startListening, 
    stopListening, 
    hasSupport, 
    clearText 
  } = useSpeechRecognition();

  // --- Refs ---
  const alarmAudioRef = useRef(null);
  const eventsRef = useRef(scheduledEvents);
  const firedRef = useRef(firedReminders);
  const isSpeakingRef = useRef(isSpeaking);

  // --- Sync State to Refs ---
  // These refs give our stable timer access to the latest state
  useEffect(() => {
    eventsRef.current = scheduledEvents;
  }, [scheduledEvents]);

  useEffect(() => {
    firedRef.current = firedReminders;
  }, [firedReminders]);

  useEffect(() => {
    isSpeakingRef.current = isSpeaking; 
  }, [isSpeaking]);


  // --- The STABLE "Alarm Clock" Timer ---
  useEffect(() => {
    const intervalId = setInterval(() => {
      // Don't fire if the bot is already speaking or an alarm is ringing
      if (isSpeakingRef.current || isAlarmRinging) {
        return;
      }

      const now = new Date();
      let eventToFire = null;

      // Loop through the *Ref* data (which is always current)
      for (const event of eventsRef.current) {
        const eventTime = new Date(event.date);
        
        // Find the first event that is due and hasn't been fired
        if (eventTime <= now && !firedRef.current.has(event.id)) {
          eventToFire = event;
          break; // Found one! Stop looking.
        }
      }

      // FIRE THE EVENT (if we found one)
      if (eventToFire) {
        console.log("🔔 Firing Reminder:", eventToFire.title, "Category:", eventToFire.category);
        
        new Notification("Easy Scheduler Reminder", {
          body: eventToFire.title,
          icon: "/favicon.ico"
        });

        // Check category to see if it's an ALARM or a spoken reminder
        if (eventToFire.category === 'ALARM') { 
          if (alarmAudioRef.current) {
            alarmAudioRef.current.play();
            setIsAlarmRinging(true); // Show the "Stop" button
          }
        } else {
          speak(`This is your reminder for: ${eventToFire.title}`);
        }
        
        // Mark it as fired (this is now safe)
        setFiredReminders(prevFiredReminders => new Set(prevFiredReminders).add(eventToFire.id));
      }
      
    }, 1000); // Check every 1 second

    }, [speak, isAlarmRinging]); // This dependency array is stable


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
    
    // Create the MAIN event
    const mainEvent = {
      id: new Date().getTime(), 
      title: title,
      date: date.toISOString(),
      category: category, 
      user_id: "ramvigneshgb"
    };

    let eventsToAdd = [mainEvent];
    let responseText = `Okay, scheduling "${title}" for ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}.`;

    // Create the PRE-REMINDER event (if it exists)
    if (preReminderDate) {
      const preReminderEvent = {
        id: new Date().getTime() + 1, 
        title: `Pre-Reminder: ${title}`,
        date: preReminderDate.toISOString(),
        // The pre-reminder's category *is* its type (ALARM or VOICE)
        category: preReminderType === 'ALARM' ? 'ALARM' : 'EVENT', 
        user_id: "ramvigneshgb"
      };
      
      eventsToAdd.push(preReminderEvent);
      
      responseText += ` I'll remind you ${preReminderText} ${preReminderType === 'ALARM' ? 'with an alarm' : 'with a voice reminder'}.`;
    }

    // Add all new events (1 or 2) to our state
    setScheduledEvents(prevEvents => [...prevEvents, ...eventsToAdd]);
    
    // Clear the conversation memory
    setConversationState(null); 
    setPendingEvent(null);
    return responseText;
  };

  // --- This is the MAIN "Brain" that handles all commands ---
  const handleTranscript = (transcript) => {
    if (!transcript || isSpeaking) return; 
    
    // Add user's message to the chat log
    const userMessage = { id: new Date().getTime(), text: transcript, type: 'user' };
    setChatEvents((prevEvents) => [...prevEvents, userMessage]); 
    
    let responseText = ""; 
    let userMessageText = transcript;
    let shouldAddUserMessage = true;

    // --- CHECK "MEMORY" (Converse) ---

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
      
      if (preReminderMs > 0 && pendingEvent) {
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
            // User said "15 minutes before" in the *first* command
            responseText = "Got it. Should that pre-reminder be a voice reminder or an alarm?";
            setConversationState('WAITING_FOR_PRE_REMINDER_TYPE');
            setPendingEvent({ title, date, category, preReminderDate, preReminderText });
          } else {
            // No pre-reminder mentioned, ask them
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

      {/* --- Sticky Alarm "Stop" Button --- */}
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

      {/* --- Main App UI --- */}
      <div className="h-full flex flex-col items-center justify-center">
        
        <p className="text-2xl md:text-4xl lg:text-7xl text-white font-bold inter-var text-center">
          Easy Scheduler
        </p>
        
        <p className="text-base md:text-lg mt-4 text-white font-normal inter-var text-center">
          Your personal voice assistant.
        </p>

        {/* --- Microphone Button --- */}
        <div className="mt-12">
          <MicrophoneButton 
            onTranscript={handleTranscript} 
            onAmplitudeChange={handleAmplitudeChange}
            disabled={isSpeaking || isAlarmRinging}
          />
        </div>

        {/* --- Main Content Area --- */}
        <div className="mt-12 w-full max-w-4xl flex flex-col gap-4">
          
          {/* --- Conversation & Schedule Boxes --- */}
          <div className="w-full flex flex-col md:flex-row gap-4">
            
            {/* Conversation Log */}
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

            {/* --- "Today's Schedule" Box (with the new filter) --- */}
            <div className="flex-1 bg-white/10 p-4 rounded-lg backdrop-blur-sm h-64 overflow-y-auto">
              <h3 className="text-lg font-semibold text-white mb-2">Today's Schedule</h3>
              <ul className="text-white/80">
                
                {/* We filter the list to only show events for "today" */}
                {scheduledEvents.filter(event => isToday(new Date(event.date))).length === 0 && (
                  <p className="text-sm text-white/50 text-center">You have no events for today.</p>
                )}

                {scheduledEvents
                  .filter(event => isToday(new Date(event.date)))
                  .map((event) => (
                    <li key={event.id} className="border-b border-white/20 py-2">
                      <p className={`font-bold ${firedReminders.has(event.id) ? 'line-through text-white/50' : ''}`}>
                        {event.title}
                      </p> 
                      <p className={`text-sm text-white/70 ${firedReminders.has(event.id) ? 'line-through' : ''}`}>
                        {/* We only show the time, since we know it's today */}
                        {new Date(event.date).toLocaleString('en-US', { timeStyle: 'short' })}
                      </p>
                      {event.preReminderText && (
                        <p className="text-xs text-blue-300">
                          Pre-Reminder: {event.preReminderText} ({event.category === 'ALARM' ? 'Alarm' : 'Voice'})
                        </p>
                      )}
                    </li>
                ))}
              </ul>
            </div>
          </div>
          
          {/* --- Chat Input Box --- */}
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