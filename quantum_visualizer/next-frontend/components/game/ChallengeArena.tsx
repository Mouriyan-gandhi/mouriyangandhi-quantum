"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import type { ChallengeConfig } from "@/lib/gameData";
import { ALL_GATES } from "@/lib/gameData";

import BlochSphere3D from "@/components/BlochSphere3D";

const API_BASE = "http://127.0.0.1:8000";

interface GateOp {
  gate: string;
  qubits: number[];
}

interface ChallengeArenaProps {
  challenge: ChallengeConfig;
  chapterColor: string;
  onComplete: (stars: number, gatesUsed: number) => void;
}

export default function ChallengeArena({ challenge, chapterColor, onComplete }: ChallengeArenaProps) {
  const [circuit, setCircuit] = useState<GateOp[]>([]);
  const [checkResult, setCheckResult] = useState<any>(null);
  const [checking, setChecking] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [hasWon, setHasWon] = useState(false);
  const [selectedQubit, setSelectedQubit] = useState(0);

  const allowedGates = ALL_GATES.filter((g) => challenge.allowedGates.includes(g.id));

  const addGate = (gateId: string) => {
    if (circuit.length >= challenge.maxGates + 10) return; // Allow some overflow for learning
    const isMulti = ["CX", "CZ", "SWAP"].includes(gateId);
    
    let qubits = [selectedQubit];
    if (isMulti) {
      // For multi-qubit gates, use selected as control, next as target (circular)
      const target = (selectedQubit + 1) % challenge.numQubits;
      qubits = [selectedQubit, target];
    }
    
    setCircuit((prev) => [...prev, { gate: gateId, qubits }]);
    setCheckResult(null);
  };

  const removeLastGate = () => {
    setCircuit((prev) => prev.slice(0, -1));
    setCheckResult(null);
  };

  const clearCircuit = () => {
    setCircuit([]);
    setCheckResult(null);
  };

  const checkSolution = async () => {
    if (circuit.length === 0) return;
    setChecking(true);
    try {
      const res = await fetch(`${API_BASE}/check-challenge`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gates: circuit,
          num_qubits: challenge.numQubits,
          target_vector: challenge.targetVector,
        }),
      });
      const data = await res.json();
      setCheckResult(data);

      if (data.passed) {
        const gateCount = circuit.length;
        let stars = 1;
        if (gateCount <= challenge.maxGates) stars = 3;
        else if (gateCount <= challenge.maxGates + 2) stars = 2;

        setHasWon(true);

        // Confetti
        try {
          const confetti = (await import("canvas-confetti")).default;
          confetti({
            particleCount: 200,
            spread: 100,
            origin: { y: 0.5 },
            colors: ["#00ffaa", "#00b4ff", "#ff3c8e", "#ffbe0b", "#9b5de5"],
          });
        } catch {}

        // Delay before calling onComplete to let user see the result
        setTimeout(() => onComplete(stars, gateCount), 2500);
      }
    } catch (err: any) {
      setCheckResult({ error: err.message, success: false });
    } finally {
      setChecking(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full flex flex-col gap-5">
      {/* Bloch Spheres — Target vs Yours */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-panel p-6 flex flex-col items-center">
          <h3 className="font-mono text-xs text-text-dim uppercase tracking-widest mb-3">🎯 Target State</h3>
          <BlochSphere3D blochVector={challenge.targetVector} color={chapterColor} label="Target" size={280} />
          <div className="mt-2 font-mono text-[10px] text-text-dim">
            ({challenge.targetVector.x.toFixed(2)}, {challenge.targetVector.y.toFixed(2)}, {challenge.targetVector.z.toFixed(2)})
          </div>
        </div>
        <div className="glass-panel p-6 flex flex-col items-center">
          <h3 className="font-mono text-xs text-text-dim uppercase tracking-widest mb-3">🧪 Your Result</h3>
          {checkResult?.user_vector ? (
            <>
              <BlochSphere3D blochVector={checkResult.user_vector} color="#ffffff" label="Result" size={280} />
              <div className="mt-2 font-mono text-[10px] text-text-dim">
                ({checkResult.user_vector.x.toFixed(4)}, {checkResult.user_vector.y.toFixed(4)}, {checkResult.user_vector.z.toFixed(4)})
              </div>
            </>
          ) : (
            <div className="w-[280px] h-[280px] flex items-center justify-center text-text-dim font-mono text-xs border border-border-subtle rounded-2xl bg-surface/30">
              Build circuit & check →
            </div>
          )}
        </div>
      </div>

      {/* Gate Palette */}
      <div className="glass-panel p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-4">
            <div className="flex flex-col">
              <p className="font-mono text-[10px] text-text-dim uppercase tracking-widest">Gate Hotbar</p>
              <span className="font-mono text-[10px] text-text-dim">
                ({circuit.length}/{challenge.maxGates} Goal)
              </span>
            </div>
            
            {challenge.numQubits > 1 && (
              <div className="flex items-center gap-2 bg-void/30 p-1 rounded-lg border border-border-subtle">
                {[...Array(challenge.numQubits)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedQubit(i)}
                    className={`px-3 py-1 rounded-md font-mono text-[10px] transition-all ${
                      selectedQubit === i 
                        ? 'bg-white/10 text-white border border-white/20' 
                        : 'text-text-dim hover:text-text-secondary'
                    }`}
                  >
                    Q{i}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button onClick={() => setShowHint(!showHint)}
            className="font-mono text-xs hover:opacity-80 transition-colors"
            style={{ color: chapterColor }}>
            {showHint ? "🙈 Hide Hint" : "💡 Hint"}
          </button>
        </div>

        <AnimatePresence>
          {showHint && (
            <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }} className="text-sm italic mb-3"
              style={{ color: `${chapterColor}99` }}>
              {challenge.hint}
            </motion.p>
          )}
        </AnimatePresence>

        <div className="flex gap-2 flex-wrap mb-6">
          {allowedGates.map((g) => (
            <button key={g.id} onClick={() => addGate(g.id)}
              disabled={hasWon}
              className="w-14 h-14 rounded-xl border font-mono text-xl font-bold transition-all hover:scale-110 disabled:opacity-30 disabled:hover:scale-100 relative group"
              style={{ color: g.color, background: `${g.color}10`, borderColor: `${g.color}30` }}>
              {g.label}
              <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 font-mono text-[9px] text-text-dim opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                {g.name}
              </span>
            </button>
          ))}
        </div>

        {/* Circuit Visualization */}
        <div className="flex flex-col gap-4 mb-6 bg-void/20 p-4 rounded-2xl border border-border-subtle overflow-x-auto">
          {[...Array(challenge.numQubits)].map((_, qIdx) => (
            <div key={qIdx} className="flex items-center gap-4 min-h-[48px] relative">
              <span className="font-mono text-xs text-text-dim w-6">Q{qIdx}</span>
              <div className="flex items-center gap-2 flex-grow relative min-w-[400px]">
                {/* Horizontal Wire */}
                <div className="absolute inset-y-1/2 left-0 right-0 h-[1px] bg-white/10 -translate-y-1/2" />
                
                {circuit.map((op, idx) => {
                  const gateInfo = ALL_GATES.find((g) => g.id === op.gate);
                  const isOnThisQubit = op.qubits.includes(qIdx);
                  const isControl = op.qubits.length > 1 && op.qubits[0] === qIdx;
                  const isTarget = op.qubits.length > 1 && op.qubits[1] === qIdx;
                  
                  if (!isOnThisQubit) return <div key={idx} className="w-10 h-10" />;
                  
                  return (
                    <motion.div key={idx} initial={{ scale: 0 }} animate={{ scale: 1 }}
                      className={`w-10 h-10 rounded-lg border font-mono text-sm font-bold flex items-center justify-center relative z-10 ${
                        isControl ? 'rounded-full scale-50' : ''
                      }`}
                      style={{ 
                        borderColor: `${gateInfo?.color || "#fff"}40`, 
                        background: isControl ? (gateInfo?.color || "#fff") : `${gateInfo?.color || "#fff"}15`, 
                        color: isControl ? 'transparent' : (gateInfo?.color || "#fff"),
                        boxShadow: `0 0 10px ${gateInfo?.color}20`
                      }}>
                      {!isControl && op.gate}
                      {/* Vertical line for multi-qubit gates */}
                      {(isControl || isTarget) && (
                        <div 
                          className="absolute w-[2px] bg-white/20 z-0" 
                          style={{ 
                            height: '60px', 
                            top: isControl ? '50%' : 'auto', 
                            bottom: isTarget ? '50%' : 'auto',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            backgroundColor: gateInfo?.color
                          }} 
                        />
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
          {circuit.length === 0 && (
            <div className="text-center py-4 text-text-dim text-xs font-mono italic">
              Circuit is empty. Select a qubit and click gates to begin.
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <button onClick={removeLastGate} disabled={circuit.length === 0 || hasWon}
            className="px-4 py-2 rounded-xl font-mono text-xs border border-border-subtle text-text-dim hover:text-text-secondary transition-all disabled:opacity-30">
            ↩ Undo
          </button>
          <button onClick={clearCircuit} disabled={circuit.length === 0 || hasWon}
            className="px-4 py-2 rounded-xl font-mono text-xs border border-border-subtle text-text-dim hover:text-quantum-pink hover:border-quantum-pink/30 transition-all disabled:opacity-30">
            ✕ Clear
          </button>
          <button onClick={checkSolution} disabled={checking || circuit.length === 0 || hasWon}
            className="btn-quantum !py-2 !px-6 !text-xs ml-auto">
            {checking ? "Analyzing Quantum State..." : "🧪 Check Solution"}
          </button>
        </div>
      </div>

      {/* Result Card */}
      <AnimatePresence>
        {checkResult && (
          <motion.div initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
            className={`glass-panel p-6 border ${checkResult.passed ? "border-quantum-green/30" : "border-quantum-pink/20"}`}>
            {checkResult.passed ? (
              <div className="text-center">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="text-5xl mb-3">🎉</motion.div>
                <h3 className="text-quantum-green font-bold text-2xl mb-2">Challenge Complete!</h3>
                <p className="text-text-secondary text-sm mb-3">
                  Fidelity: {checkResult.fidelity}% · Gates used: {checkResult.gate_count}
                </p>
                <p className="text-3xl">
                  {checkResult.gate_count <= challenge.maxGates ? "⭐⭐⭐" : checkResult.gate_count <= challenge.maxGates + 2 ? "⭐⭐☆" : "⭐☆☆"}
                </p>
              </div>
            ) : (
              <div className="text-center">
                <div className="text-3xl mb-2">🤔</div>
                <h3 className="text-quantum-pink font-bold text-xl mb-1">Not quite!</h3>
                <p className="text-text-secondary text-sm">
                  Fidelity: {checkResult.fidelity}% — you need ≥95%. Keep trying!
                </p>
                {checkResult.error && <p className="text-red-400 text-xs mt-2">{checkResult.error}</p>}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
