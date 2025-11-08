'use client'; 

import { useState, useEffect, useRef, useCallback } from 'react';

const hasSpeechRecognition = 
  typeof window !== 'undefined' && 
  ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

export const useSpeechRecognition = () => {
  const [text, setText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  
  // This ref instantly tracks the listening state to prevent race conditions
  const listeningRef = useRef(isListening);

  // Keep the ref in sync with the state
  useEffect(() => {
    listeningRef.current = isListening;
  }, [isListening]);

  useEffect(() => {
    if (!hasSpeechRecognition) {
      console.error("Speech recognition is not supported in this browser.");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = true; 
    recognition.interimResults = true; 
    recognition.lang = 'en-US'; 

    recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript.trim();
        }
      }
      if (finalTranscript) {
        setText(finalTranscript);
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
    };
    
    recognition.onend = () => {
      setIsListening(false);
      listeningRef.current = false; // Keep ref in sync
    };

    return () => {
      recognition.stop();
    };
  }, []); // Runs once

  const startListening = useCallback(() => {
    // Check the ref (which is instant) not the state
    if (recognitionRef.current && !listeningRef.current) {
      listeningRef.current = true; // Set instantly
      setIsListening(true);
      setText(''); 
      try {
        recognitionRef.current.start();
      } catch(e) {
        console.error("Error starting recognition (already started?):", e);
        listeningRef.current = false;
        setIsListening(false);
      }
    }
  }, []); // Stable function

  const stopListening = useCallback(() => {
    // Check the ref (which is instant)
    if (recognitionRef.current && listeningRef.current) {
      listeningRef.current = false; // Set instantly
      setIsListening(false);
      recognitionRef.current.stop();
    }
  }, []); // Stable function

  const clearText = useCallback(() => {
    setText('');
  }, []);

  return {
    text,
    isListening,
    startListening,
    stopListening,
    clearText,
    hasSupport: hasSpeechRecognition
  };
};