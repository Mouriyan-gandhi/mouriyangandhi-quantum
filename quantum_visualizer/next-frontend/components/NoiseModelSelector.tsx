"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, Zap, Waves, Flame } from 'lucide-react';

interface NoiseModelSelectorProps {
  noiseModel: string;
  setNoiseModel: (m: string) => void;
  noiseLevel: number;
  setNoiseLevel: (l: number) => void;
}

const MODELS = [
  {
    id: "depolarizing",
    name: "Depolarizing Noise",
    icon: <Waves className="w-6 h-6" />,
    color: "from-blue-500 to-cyan-400",
    description: "Uniformly degrades the state towards a completely mixed state. The most common generic error model."
  },
  {
    id: "bit_flip",
    name: "Bit Flip (X Error)",
    icon: <Zap className="w-6 h-6" />,
    color: "from-yellow-400 to-orange-500",
    description: "Randomly flips the state from |0⟩ to |1⟩ or vice versa, mimicking classical bit errors."
  },
  {
    id: "phase_flip",
    name: "Phase Flip (Z Error)",
    icon: <ShieldAlert className="w-6 h-6" />,
    color: "from-purple-500 to-pink-500",
    description: "Randomly shifts the relative phase of the superposition. Unique to quantum systems."
  },
  {
    id: "thermal",
    name: "Thermal Relaxation",
    icon: <Flame className="w-6 h-6" />,
    color: "from-red-500 to-rose-600",
    description: "Qubits losing energy to the environment (T1) and losing phase coherence (T2)."
  }
];

export default function NoiseModelSelector({ noiseModel, setNoiseModel, noiseLevel, setNoiseLevel }: NoiseModelSelectorProps) {
  return (
    <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
      {/* Decorative background mesh */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none mix-blend-overlay"></div>
      
      <div className="relative z-10 flex flex-col gap-6">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-white/50 bg-clip-text text-transparent mb-2">Decoherence Mechanisms</h2>
          <p className="text-sm text-gray-400 font-mono">Select the dominant environmental noise affecting the quantum system.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {MODELS.map((model) => (
            <motion.button
              key={model.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setNoiseModel(model.id)}
              className={`text-left p-4 rounded-2xl border transition-all duration-300 ${
                noiseModel === model.id
                  ? 'border-white/40 bg-white/10 shadow-[0_0_30px_rgba(255,255,255,0.1)]'
                  : 'border-white/5 bg-black/20 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-4 mb-3">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${model.color} text-white shadow-lg`}>
                  {model.icon}
                </div>
                <h3 className="font-bold text-white tracking-wide">{model.name}</h3>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed font-mono">
                {model.description}
              </p>
            </motion.button>
          ))}
        </div>

        <div className="mt-4 p-5 bg-black/30 rounded-2xl border border-white/5">
          <div className="flex justify-between items-center mb-4">
            <span className="font-mono text-sm text-gray-300 uppercase tracking-widest">Error Rate Magnitude</span>
            <span className="font-mono text-xl font-bold bg-gradient-to-r from-[#00ffaa] to-cyan-400 bg-clip-text text-transparent">
              {(noiseLevel * 100).toFixed(1)}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="0.5"
            step="0.01"
            value={noiseLevel}
            onChange={(e) => setNoiseLevel(parseFloat(e.target.value))}
            className="w-full appearance-none bg-white/10 h-2 rounded-full outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-[0_0_15px_rgba(255,255,255,0.5)] [&::-webkit-slider-thumb]:cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-gray-500 mt-2 font-mono uppercase">
            <span>Ideal (0%)</span>
            <span>Chaos (50%)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
