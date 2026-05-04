"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function GroverMaze() {
  const [numQubits, setNumQubits] = useState(4); // 4 qubits = 16 rooms
  const totalRooms = Math.pow(2, numQubits);
  
  const [targetRoom, setTargetRoom] = useState<number>(7);
  const [amplitudes, setAmplitudes] = useState<number[]>(() => Array(Math.pow(2, 4)).fill(1 / Math.sqrt(Math.pow(2, 4))));
  
  const [stepCount, setStepCount] = useState(0);
  const [isOraclePhase, setIsOraclePhase] = useState(true); // true = next step is oracle, false = diffusion

  // Reset simulation
  useEffect(() => {
    setAmplitudes(Array(totalRooms).fill(1 / Math.sqrt(totalRooms)));
    setTargetRoom(Math.floor(Math.random() * totalRooms));
    setStepCount(0);
    setIsOraclePhase(true);
  }, [numQubits, totalRooms]);

  const handleReset = () => {
    setAmplitudes(Array(totalRooms).fill(1 / Math.sqrt(totalRooms)));
    setStepCount(0);
    setIsOraclePhase(true);
  };

  const handleOracle = () => {
    const newAmps = [...amplitudes];
    newAmps[targetRoom] = -newAmps[targetRoom]; // Flip phase
    setAmplitudes(newAmps);
    setIsOraclePhase(false);
  };

  const handleDiffusion = () => {
    const sum = amplitudes.reduce((acc, val) => acc + val, 0);
    const mean = sum / totalRooms;
    
    const newAmps = amplitudes.map(a => 2 * mean - a); // Invert about mean
    setAmplitudes(newAmps);
    setIsOraclePhase(true);
    setStepCount(prev => prev + 1);
  };

  const handleIteration = () => {
    if (isOraclePhase) {
      handleOracle();
      setTimeout(handleDiffusion, 600); // Auto-run diffusion after oracle
    }
  };

  // Optimal iterations ≈ pi/4 * sqrt(totalRooms)
  const optimalSteps = Math.floor((Math.PI / 4) * Math.sqrt(totalRooms));

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto w-full p-4">
      {/* Metaphor Explanation */}
      <div className="bg-card rounded-lg p-6 border border-border-subtle">
        <h2 className="text-xl font-semibold mb-3 text-quantum-violet">🏁 Grover's Maze Metaphor</h2>
        <p className="text-text-secondary mb-4">
          Imagine searching a maze with <span className="tooltip" title="Quantum superposition allows checking multiple rooms simultaneously">quantum superposition</span>. 
          The <span className="tooltip" title="Marks the target room with a phase flip">oracle</span> identifies the goal, and <span className="tooltip" title="Amplifies the target amplitude while suppressing others">diffusion</span> increases the probability of finding it.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <h4 className="font-medium text-text-primary mb-2">Oracle Phase</h4>
            <p className="text-text-dim">The quantum oracle "marks" the target room by flipping its phase (negative amplitude). Like placing a signpost in the maze.</p>
          </div>
          <div>
            <h4 className="font-medium text-text-primary mb-2">Diffusion Phase</h4>
            <p className="text-text-dim">The diffusion operator amplifies the marked room's amplitude while reducing others. Like quantum interference guiding you toward the goal.</p>
          </div>
        </div>
      </div>

      {/* Controls & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 flex flex-col justify-center">
          <h3 className="font-mono text-[10px] uppercase tracking-widest text-text-dim mb-2">Target Room</h3>
          <p className="text-3xl font-bold text-glow text-[#00b4ff]">Room {targetRoom}</p>
          <p className="text-xs text-text-secondary mt-1">Hidden from the algorithm!</p>
        </div>

        <div className="glass-panel p-6 flex flex-col justify-center">
          <h3 className="font-mono text-[10px] uppercase tracking-widest text-text-dim mb-2">Complexity</h3>
          <p className="font-mono text-sm mb-1"><span className="text-text-dim">Classical O(N):</span> {totalRooms / 2} avg steps</p>
          <p className="font-mono text-sm"><span className="text-text-dim">Quantum (O(√N)):</span> ~{optimalSteps} steps</p>
        </div>

        <div className="glass-panel p-6 flex flex-col justify-center border border-quantum-green/30 relative overflow-hidden">
           <div
              className="absolute inset-0 opacity-10"
              style={{
                background: `radial-gradient(circle at top right, #00ffaa, transparent 70%)`,
              }}
            />
          <h3 className="font-mono text-[10px] uppercase tracking-widest text-text-dim mb-2 text-quantum-green">Current Steps</h3>
          <p className="text-4xl font-bold text-quantum-green">{stepCount}</p>
        </div>
      </div>

      {/* Main Visualization */}
      <div className="glass-panel p-6 flex flex-col gap-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold tracking-tight">Amplitude Amplification</h2>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setNumQubits(Math.max(2, numQubits - 1))}
              className="px-3 py-1 rounded-md bg-surface border border-border-subtle"
            >- Qubits</button>
            <span className="font-mono text-sm">{numQubits} Qubits ({totalRooms} Rooms)</span>
            <button
              onClick={() => setNumQubits(Math.min(6, numQubits + 1))}
              className="px-3 py-1 rounded-md bg-surface border border-border-subtle"
            >+ Qubits</button>
          </div>
        </div>

        {/* Amplitude Chart */}
        <div className="relative h-64 border-b border-border-subtle flex items-end gap-1 px-4 pb-0">
          {/* 0 line */}
          <div className="absolute left-0 right-0 top-1/2 h-px bg-white/20 z-0" />
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-mono text-text-dim z-10">0</span>
          
          {amplitudes.map((amp, idx) => {
            const prob = amp * amp;
            const isNegative = amp < 0;
            const heightPct = Math.abs(amp) * 100; // Visual scaling
            const isTarget = idx === targetRoom;

            return (
              <div key={idx} className="flex-1 flex flex-col items-center justify-center relative h-full group">
                <AnimatePresence>
                  {isTarget && !isOraclePhase && (
                    <motion.div 
                      initial={{ opacity: 1, scale: 1.5 }}
                      animate={{ opacity: 0, scale: 2 }}
                      className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-red-500 rounded-full blur-md z-0"
                    />
                  )}
                </AnimatePresence>
                
                <motion.div
                  className={`w-full max-w-[20px] rounded-sm z-10 ${
                    isNegative ? "bg-red-500" : "bg-[#00b4ff]"
                  }`}
                  initial={false}
                  animate={{
                    height: `${heightPct}%`,
                    y: isNegative ? "50%" : "-50%",
                    opacity: isTarget && !isOraclePhase ? 0.5 : 1
                  }}
                  transition={{ type: "spring", stiffness: 100, damping: 15 }}
                  style={{
                    boxShadow: isTarget ? `0 0 10px ${isNegative ? '#ef4444' : '#00b4ff'}` : 'none'
                  }}
                />
                
                {/* Tooltip */}
                <div className="absolute top-0 opacity-0 group-hover:opacity-100 transition-opacity bg-surface border border-border-subtle p-2 rounded text-[10px] font-mono z-20 whitespace-nowrap pointer-events-none">
                  Room {idx} <br/>
                  Amp: {amp.toFixed(3)} <br/>
                  Prob: {(prob * 100).toFixed(1)}%
                </div>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center mt-4">
          <div className="flex gap-4">
            <button
              onClick={handleReset}
              className="px-6 py-3 rounded-xl border border-border-subtle bg-surface hover:bg-surface-hover font-mono text-sm transition-all"
            >
              Reset State
            </button>
            <button
              onClick={handleIteration}
              disabled={stepCount >= optimalSteps + 2}
              className="px-6 py-3 rounded-xl border border-quantum-purple/30 bg-quantum-purple/10 text-quantum-purple hover:bg-quantum-purple/20 font-mono text-sm font-bold transition-all disabled:opacity-50"
            >
              Run Iteration (Oracle + Diffusion)
            </button>
          </div>
          <div className="text-right">
             <p className="font-mono text-sm text-text-secondary">
              Phase: <strong className={isOraclePhase ? "text-[#00b4ff]" : "text-red-500"}>
                {isOraclePhase ? "Awaiting Oracle (Mark)" : "Awaiting Diffusion (Amplify)"}
              </strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
