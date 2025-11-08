'use client';

import { useState, useRef, useCallback } from 'react';

export const useMicrophoneAmplitude = () => {
  const [amplitude, setAmplitude] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Refs to hold the audio-processing objects
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const streamRef = useRef(null);
  const animationFrameRef = useRef(null);

  // This function runs the audio visualizer loop
  const runLoop = useCallback(() => {
    if (!analyserRef.current) return;

    // Create an array to hold the audio data
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    // Get the byte frequency data
    analyserRef.current.getByteFrequencyData(dataArray);

    // Calculate an average volume
    let sum = 0;
    for (const item of dataArray) {
      sum += item;
    }
    const avg = sum / dataArray.length;
    
    // Scale the amplitude to a 0-1 range (or higher, you can tweak this)
    // avg is 0-255, so we divide by 255
    const scaledAmplitude = avg / 255;
    
    setAmplitude(scaledAmplitude);

    // Continue the loop
    animationFrameRef.current = requestAnimationFrame(runLoop);
  }, []);

  // Function to start listening to the mic
  const startAnalyzing = useCallback(async () => {
    if (isAnalyzing) return;

    try {
      // Get permission and stream from the microphone
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Create the audio processing objects
      const context = new (window.AudioContext || window.webkitAudioContext)();
      audioContextRef.current = context;
      
      const source = context.createMediaStreamSource(stream);
      sourceRef.current = source;
      
      const analyser = context.createAnalyser();
      analyserRef.current = analyser;
      
      // Connect the mic stream to the analyser
      source.connect(analyser);

      setIsAnalyzing(true);
      // Start the visualizer loop
      animationFrameRef.current = requestAnimationFrame(runLoop);

    } catch (err) {
      console.error('Error getting microphone audio:', err);
    }
  }, [isAnalyzing, runLoop]);

  // Function to stop listening
  const stopAnalyzing = useCallback(() => {
    if (!isAnalyzing) return;

    // Stop the visualizer loop
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    // Stop the audio stream (turn off the mic)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    
    // Disconnect and close the audio objects
    if (sourceRef.current) {
      sourceRef.current.disconnect();
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }

    setAmplitude(0);
    setIsAnalyzing(false);
  }, [isAnalyzing]);

  return { amplitude, isAnalyzing, startAnalyzing, stopAnalyzing };
};