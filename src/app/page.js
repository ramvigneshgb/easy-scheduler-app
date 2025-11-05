import React from "react";
import { WavyBackground } from "@/components/wavy-background";

export default function Home() {
  return (
    // We only need the WavyBackground component.
    // We add "h-full" to make it fill the "main" area we defined in the layout.
    <WavyBackground 
      className="z-0 max-w-none h-full" 
      waveOpacity={0.5}
    >
      {/* pt-20 pushes the text down from the *top of this container*,
        not the top of the screen, so it's centered perfectly.
      */}
      <div className="pt-20">
        <p className="text-2xl md:text-4xl lg:text-7xl text-white font-bold inter-var text-center">
          Easy Scheduler
        </p>
        <p className="text-base md:text-lg mt-4 text-white font-normal inter-var text-center">
          Your personal voice assistant.
        </p>
      </div>
    </WavyBackground>
  );
}