'use client';

import { useState, useEffect, useCallback } from 'react'; // <-- IMPORT useCallback

const hasSpeechSynthesis = 
  typeof window !== 'undefined' && 'speechSynthesis' in window;

export const useSpeechSynthesis = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState([]);

  useEffect(() => {
    if (!hasSpeechSynthesis) {
      console.error("Speech synthesis is not supported in this browser.");
      return;
    }

    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      if (availableVoices.length > 0) {
        setVoices(availableVoices);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // --- 1. WRAP 'speak' in useCallback ---
  // This makes the function "stable"
  const speak = useCallback((text) => {
    if (!hasSpeechSynthesis || isSpeaking) {
      return; 
    }
    
    const utterance = new SpeechSynthesisUtterance(text);
    
    const googleVoice = voices.find(
      voice => voice.name.includes('Google') && voice.lang.includes('en-US')
    );
    const microsoftVoice = voices.find(
      voice => voice.name.includes('Zira') || voice.name.includes('David') 
    );
    const fallbackVoice = voices.find(voice => voice.lang.includes('en'));

    if (googleVoice) {
      utterance.voice = googleVoice;
    } else if (microsoftVoice) {
      utterance.voice = microsoftVoice;
    } else if (fallbackVoice) {
      utterance.voice = fallbackVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event.error);
      setIsSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
    
  }, [isSpeaking, voices]); // <-- Add dependencies

  return {
    speak,
    isSpeaking,
    hasSupport: hasSpeechSynthesis
  };
};