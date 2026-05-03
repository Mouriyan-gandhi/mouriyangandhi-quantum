import React from "react";
import WaveInterferometer from "@/components/visualizers/WaveInterferometer";

export default function WavesSimulationPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] w-full">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-glow">Interfering Waves Metaphor</h1>
        <p className="text-text-secondary max-w-2xl mx-auto">
          Every quantum state $|\psi\rangle = \alpha|0\rangle + \beta|1\rangle$ can be thought of as overlapping waves. 
          The real and imaginary parts of the probability amplitudes interfere with each other when gates are applied. 
          When measured, the wave instantly collapses to a single state.
        </p>
      </div>
      
      <WaveInterferometer />
    </div>
  );
}
