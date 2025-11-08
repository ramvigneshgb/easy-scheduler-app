'use client';

import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useMicrophoneAmplitude } from '@/hooks/useMicrophoneAmplitude'; // 1. Import the new hook
import { useEffect, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';

// 2. Add a new prop: onAmplitudeChange
export const MicrophoneButton = ({ onTranscript, onAmplitudeChange, disabled = false }) => {
  const [isMounted, setIsMounted] = useState(false);

  // The "Ears" hook (for text)
  const {
    text,
    isListening,
    startListening,
    stopListening,
    hasSupport: hasSpeechSupport,
    clearText
  } = useSpeechRecognition();

  // 3. The "Visualizer" hook (for volume)
  const { 
    amplitude, 
    isAnalyzing, 
    startAnalyzing, 
    stopAnalyzing 
  } = useMicrophoneAmplitude();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // This hook sends the final *text* up to page.js
  useEffect(() => {
    if (!isListening && text) {
      if (onTranscript) {
        onTranscript(text);
        clearText(); 
      }
    }
  }, [text, isListening, onTranscript, clearText]);

  // 4. This new hook sends the *amplitude* up to page.js
  useEffect(() => {
    if (onAmplitudeChange) {
      onAmplitudeChange(amplitude);
    }
  }, [amplitude, onAmplitudeChange]);

  // 5. Update the click handler to control BOTH hooks
  const handleClick = () => {
    if (isListening) {
      stopListening();  // Stop the "Ears"
      stopAnalyzing();  // Stop the "Visualizer"
    } else {
      startListening(); // Start the "Ears"
      startAnalyzing(); // Start the "Visualizer"
    }
  };

  // Check for support for *both* features
  if (!isMounted || !hasSpeechSupport) {
    return null; 
  }

  // We use `isListening` to control the button's appearance
  const isMicOn = isListening || isAnalyzing;

  return (
    <div>
      <button
        onClick={handleClick}
        disabled={disabled}
        className={`p-3 rounded-full transition-colors
          ${isMicOn
            ? 'bg-red-500 text-white hover:bg-red-600' 
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'
          }
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        {isMicOn ? <MicOff size={24} /> : <Mic size={24} />}
      </button>

      <p className="text-xs mt-2 text-center text-white/70">
        {isMicOn ? "Listening..." : "Click to speak"}
      </p>
    </div>
  );
};