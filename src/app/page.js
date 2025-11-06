// This is a test commit on a new branch
'use client';

import { useState } from 'react'; 
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { WavyBackground } from "@/components/wavy-background";
import { MicrophoneButton } from "@/components/ui/MicrophoneButton";
// We only need parseCommand now!
import { parseCommand } from '@/lib/assistant'; 

// --- 1. NEW HELPER FUNCTIONS ---

// Checks if a given date is today
const isToday = (someDate) => {
  const today = new Date();
  return someDate.getDate() == today.getDate() &&
         someDate.getMonth() == today.getMonth() &&
         someDate.getFullYear() == today.getFullYear();
};

// This builds our smart confirmation message
const getConfirmationMessage = (title, date, category) => {
  // Format the time to be readable
  const timeString = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  let baseMessage = `Okay, scheduling "${title}" for ${timeString}.`;
  
  if (category === 'TASK') {
    // This is your new smart logic!
    if (isToday(date)) {
      baseMessage += " Since it's today, I'll remind you 10 minutes before.";
    } else {
      baseMessage += " I'll remind you 1 day before.";
    }
  } else if (category === 'EVENT') {
    baseMessage += " I'll remind you 10 minutes before.";
  }
  
  return baseMessage;
};

export default function Home() {
  const [events, setEvents] = useState([]);
  const { speak, isSpeaking } = useSpeechSynthesis();

  // We only need ONE memory state now: "what am I waiting for?"
  const [conversationState, setConversationState] = useState(null);
  const [pendingEvent, setPendingEvent] = useState(null);

  const handleTranscript = (transcript) => {
    if (!transcript || isSpeaking) return; 

    const userMessage = { id: new Date().getTime(), text: transcript, type: 'user' };
    setEvents((prevEvents) => [...prevEvents, userMessage]);
    
    let responseText = ""; 

    // --- CHECK "MEMORY" FIRST ---
    // (We removed WAITING_FOR_AM_PM because Chrono handles it!)

    if (conversationState === 'WAITING_FOR_TIME') {
      // The user is replying with a time (e.g., "tomorrow at 10")
      const results = parse(transcript, new Date(), { forwardDate: true });
      
      if (results.length > 0 && pendingEvent) {
        // We got a date/time!
        const { title, category } = pendingEvent;
        const eventDate = results[0].start.date();
        
        responseText = getConfirmationMessage(title, eventDate, category);
        setConversationState(null); 
        setPendingEvent(null);
      } else {
        // Didn't understand the time
        responseText = "Sorry, I was expecting a time. Can you please say that again?";
      }

    } else {
      // --- NO "MEMORY"? Parse a new command. ---
      const command = parseCommand(transcript);

      switch (command.intent) {
        case 'SCHEDULE_EVENT_WITH_TIME': {
          const { title, date, category } = command.entities;
          responseText = getConfirmationMessage(title, date, category);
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
          break;
      }
    }
    
    // --- Add the assistant's final response to the log ---
    const assistantMessage = {
      id: new Date().getTime() + 1, 
      text: responseText,
      type: 'assistant'
    };
    setEvents((prevEvents) => [...prevEvents, assistantMessage]);
    
    // Make the assistant speak!
    speak(responseText);
  };

  return (
    // ... (The rest of your return code is EXACTLY THE SAME) ...
    <WavyBackground
      className="z-0 max-w-none h-full"
      waveOpacity={0.5}
    >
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
            disabled={isSpeaking} 
          />
        </div>

        {/* Chat Log UI (same as before) */}
        <div className="mt-12 w-full max-w-md bg-white/10 p-4 rounded-lg backdrop-blur-sm h-64 overflow-y-auto">
          <ul className="flex flex-col space-y-2">
            
            {events.length === 0 && (
              <p className="text-sm text-white/50 text-center">Click the mic to speak.</p>
            )}

            {events.map((event) => (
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
      </div>
    </WavyBackground>
  );
}