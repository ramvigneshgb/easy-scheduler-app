'use client';

import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useEffect, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';

export const MicrophoneButton = ({ onTranscript, disabled = false }) => {
  const [isMounted, setIsMounted] = useState(false);

  const {
    text,
    isListening,
    startListening,
    stopListening,
    hasSupport,
    clearText // Get the clearText function
  } = useSpeechRecognition();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // This useEffect now calls clearText() to prevent the loop
  useEffect(() => {
    if (!isListening && text) {
      if (onTranscript) {
        onTranscript(text);
        clearText(); // Clear the text to stop the loop
      }
    }
  }, [text, isListening, onTranscript, clearText]); // Add clearText to dependency array

  const handleClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  if (!isMounted || !hasSupport) {
    return null;
  }

  return (
    <div>
      <button
        onClick={handleClick}
        disabled={disabled} // Add the disabled prop
        className={`p-3 rounded-full transition-colors
          ${isListening
            ? 'bg-red-500 text-white hover:bg-red-600'
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'
          }
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        {isListening ? <MicOff size={24} /> : <Mic size={24} />}
      </button>

      <p className="text-xs mt-2 text-center text-white/70">
        {isListening ? "Listening..." : "Click to speak"}
      </p>
    </div>
  );
};