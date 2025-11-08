"use client";
import { cn } from "@/lib/utils";
import React, { useEffect, useRef } from "react";
import { createNoise3D } from "simplex-noise";

export const WavyBackground = ({
  children,
  className,
  containerClassName,
  colors,
  waveWidth,
  backgroundFill,
  blur = 10,
  speed = "fast",
  waveOpacity = 0.5,
  // 1. We still accept the amplitude prop
  amplitude = 0,
  ...props
}) => {
  const noise = createNoise3D();
  let w, h, nt, i, x, canvas, ctx;
  const canvasRef = useRef(null);
  
  // --- 2. THE FIX: Create a Ref to hold the amplitude ---
  // This ref can be accessed by the animation loop
  const amplitudeRef = useRef(0);

  // --- 3. THE FIX: Create an effect to update the ref ---
  // This runs every time the 'amplitude' prop changes
  useEffect(() => {
    amplitudeRef.current = amplitude;
  }, [amplitude]);


  const getSpeed = () => {
    switch (speed) {
      case "slow":
        return 0.001;
      case "fast":
        return 0.002;
      default:
        return 0.001;
    }
  };

  const init = () => {
    canvas = canvasRef.current;
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    if (!ctx) return;
    w = ctx.canvas.width = window.innerWidth;
    h = ctx.canvas.height = window.innerHeight;
    ctx.filter = `blur(${blur}px)`;
    nt = 0;
    x = 0;
    i = 0;
    render();
  };

  const waveColors = colors || [
    "#38bdf8",
    "#818cf8",
    "#c084fc",
    "#e879f9",
    "#22d3ee",
  ];

  const drawWave = (n) => {
    nt += getSpeed();

    // --- 4. THE FIX: Read the amplitude from the REF ---
    // This gives us the *current* amplitude value
    const currentAmplitude = amplitudeRef.current;

    // Calculate pulse & width
    const pulse = 1 + (currentAmplitude * 2);
    const width = (waveWidth || 50) + (currentAmplitude * 25);
    
    for (i = 0; i < n; i++) {
      ctx.beginPath();
      ctx.lineWidth = width; // Use dynamic width
      ctx.strokeStyle = waveColors[i % waveColors.length];
      for (x = 0; x < w; x += 5) {
        var y = noise(x / 800, 0.3 * i, nt) * (100 * pulse); // Use dynamic pulse
        ctx.lineTo(x, y + h * 0.5); // Main wave
      }
      ctx.stroke();
      ctx.closePath();
    }
  };

  let animationId;
  const render = () => {
    ctx.fillStyle = backgroundFill || "black";
    ctx.globalAlpha = waveOpacity;
    ctx.fillRect(0, 0, w, h);
    drawWave(5);
    animationId = requestAnimationFrame(render);
  };

  useEffect(() => {
    init();
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, []); 

  return (
    <div className={cn("h-full w-full", containerClassName)}>
      <canvas
        className="absolute inset-0 z-0"
        ref={canvasRef}
        id="canvas"
      ></canvas>
      <div className={cn("relative z-10", className)} {...props}>
        {children}
      </div>
    </div>
  );
};