"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";

const BlochSphere3D = dynamic(() => import("@/components/BlochSphere3D"), {
  ssr: false,
  loading: () => (
    <div className="w-[180px] h-[180px] flex items-center justify-center text-text-dim font-mono text-sm border border-border-subtle rounded-2xl">
      Loading 3D...
    </div>
  ),
});

const API_BASE = "http://127.0.0.1:8000";

interface GateOp {
  gate: string;
  qubits: number[];
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: "beginner" | "intermediate" | "expert";
  target: { x: number; y: number; z: number };
  num_qubits: number;
  max_gates: number;
  hint: string;
  color: string;
}

const CHALLENGES: Challenge[] = [
  {
    id: "superposition",
    title: "Create Superposition",
    description: "Put the qubit into an equal superposition of |0⟩ and |1⟩. The state vector should point along the +X axis.",
    difficulty: "beginner",
    target: { x: 1, y: 0, z: 0 },
    num_qubits: 1,
    max_gates: 1,
    hint: "Only one gate needed. It rhymes with 'Hadamard' 😉",
    color: "#00ffaa",
  },
  {
    id: "flip",
    title: "Flip to |1⟩",
    description: "Flip the qubit from |0⟩ to |1⟩. The Bloch vector should point to the south pole.",
    difficulty: "beginner",
    target: { x: 0, y: 0, z: -1 },
    num_qubits: 1,
    max_gates: 1,
    hint: "Think NOT gate — it's in the name.",
    color: "#ff3c8e",
  },
  {
    id: "minus_state",
    title: "Reach |−⟩ State",
    description: "Create the |-⟩ state: the Bloch vector pointing along the -X axis.",
    difficulty: "intermediate",
    target: { x: -1, y: 0, z: 0 },
    num_qubits: 1,
    max_gates: 2,
    hint: "First flip, then superpose. Or superpose then phase-flip!",
    color: "#00b4ff",
  },
  {
    id: "y_plus",
    title: "Reach |i⟩ State",
    description: "Point the Bloch vector along the +Y axis. This is the |i⟩ state.",
    difficulty: "intermediate",
    target: { x: 0, y: 1, z: 0 },
    num_qubits: 1,
    max_gates: 2,
    hint: "S gate rotates around Z by π/2. Combine with H...",
    color: "#9b5de5",
  },
  {
    id: "t_state",
    title: "Create T State",
    description: "Apply gates to reach the T-state: Bloch vector at (1/√2, 1/√2, 0). Hint: H then T.",
    difficulty: "intermediate",
    target: { x: 0.7071, y: 0.7071, z: 0 },
    num_qubits: 1,
    max_gates: 2,
    hint: "Hadamard puts you on the equator. T rotates π/4 around Z.",
    color: "#ffbe0b",
  },
  {
    id: "south_west",
    title: "Mystery State",
    description: "Reach the state (-1/√2, 0, -1/√2). This one's tricky!",
    difficulty: "expert",
    target: { x: -0.7071, y: 0, z: -0.7071 },
    num_qubits: 1,
    max_gates: 3,
    hint: "X → H gets you to |-⟩. What brings you out of the equatorial plane?",
    color: "#ff3c8e",
  },
];

const GATE_PALETTE = [
  { id: "H", label: "H", color: "#00ffaa" },
  { id: "X", label: "X", color: "#ff3c8e" },
  { id: "Y", label: "Y", color: "#ffbe0b" },
  { id: "Z", label: "Z", color: "#00b4ff" },
  { id: "T", label: "T", color: "#9b5de5" },
  { id: "S", label: "S", color: "#9b5de5" },
];

const DIFFICULTY_COLORS = {
  beginner: "#00ffaa",
  intermediate: "#ffbe0b",
  expert: "#ff3c8e",
};

const TITLES = [
  { minStars: 0, title: "Quantum Novice", emoji: "🔬" },
  { minStars: 3, title: "Wave Function Explorer", emoji: "🌊" },
  { minStars: 6, title: "Entanglement Engineer", emoji: "⚡" },
  { minStars: 10, title: "Qubit Wizard", emoji: "🧙‍♂️" },
  { minStars: 15, title: "Quantum Overlord", emoji: "👑" },
];

function getTitle(stars: number) {
  return [...TITLES].reverse().find((t) => stars >= t.minStars) || TITLES[0];
}

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 25 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
});

export default function ChallengesPage() {
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [circuit, setCircuit] = useState<GateOp[]>([]);
  const [checkResult, setCheckResult] = useState<any>(null);
  const [checking, setChecking] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [completedChallenges, setCompletedChallenges] = useState<Record<string, { stars: number; gates: number }>>({});
  const [showHint, setShowHint] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("quantum-challenges");
    if (saved) setCompletedChallenges(JSON.parse(saved));
  }, []);

  const totalStars = Object.values(completedChallenges).reduce((sum, c) => sum + c.stars, 0);
  const playerTitle = getTitle(totalStars);

  const addGate = (gateId: string) => {
    if (selectedChallenge && circuit.length >= selectedChallenge.max_gates) return;
    setCircuit((prev) => [...prev, { gate: gateId, qubits: [0] }]);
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

  const selectChallenge = (c: Challenge) => {
    setSelectedChallenge(c);
    setCircuit([]);
    setCheckResult(null);
    setShowHint(false);
  };

  const checkSolution = async () => {
    if (!selectedChallenge || circuit.length === 0) return;
    setChecking(true);
    try {
      const res = await fetch(`${API_BASE}/check-challenge`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gates: circuit,
          num_qubits: selectedChallenge.num_qubits,
          target_vector: selectedChallenge.target,
        }),
      });
      const data = await res.json();
      setCheckResult(data);

      if (data.passed) {
        // Calculate stars
        const gateCount = circuit.length;
        const maxGates = selectedChallenge.max_gates;
        let stars = 1;
        if (gateCount <= maxGates) stars = 3;
        else if (gateCount <= maxGates + 1) stars = 2;

        const newCompleted = {
          ...completedChallenges,
          [selectedChallenge.id]: { stars, gates: gateCount },
        };
        setCompletedChallenges(newCompleted);
        localStorage.setItem("quantum-challenges", JSON.stringify(newCompleted));

        // Confetti!
        setShowConfetti(true);
        try {
          const confetti = (await import("canvas-confetti")).default;
          confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ["#00ffaa", "#00b4ff", "#ff3c8e", "#ffbe0b", "#9b5de5"],
          });
        } catch {}
        setTimeout(() => setShowConfetti(false), 3000);
      }
    } catch (err: any) {
      setCheckResult({ error: err.message, success: false });
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Hero */}
      <motion.div {...fadeUp(0)} className="glass-panel p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-quantum-amber/5 rounded-full blur-[80px]" />
        <div className="relative z-10 flex items-start justify-between flex-wrap gap-4">
          <div>
            <span className="chip mb-4">
              <span className="dot" style={{ background: "#ffbe0b", boxShadow: "0 0 8px #ffbe0b" }} />
              GAMIFIED LEARNING
            </span>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">
              Quantum <span className="text-quantum-amber">Challenges</span>
            </h1>
            <p className="text-text-secondary text-lg max-w-2xl leading-relaxed">
              Solve quantum puzzles by applying gates to reach target states. 
              Earn stars ⭐ and climb the ranks!
            </p>
          </div>

          {/* Score display */}
          <div className="glass-panel p-4 text-center min-w-[160px]">
            <div className="text-3xl mb-1">{playerTitle.emoji}</div>
            <div className="font-mono text-xs text-quantum-amber uppercase tracking-widest">{playerTitle.title}</div>
            <div className="text-2xl font-bold mt-2">{totalStars} ⭐</div>
            <div className="font-mono text-[10px] text-text-dim mt-1">
              {Object.keys(completedChallenges).length}/{CHALLENGES.length} complete
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Challenge List */}
        <motion.div {...fadeUp(0.1)} className="flex flex-col gap-3">
          {CHALLENGES.map((c, i) => {
            const completed = completedChallenges[c.id];
            const isActive = selectedChallenge?.id === c.id;
            return (
              <motion.button
                key={c.id}
                {...fadeUp(0.1 + i * 0.05)}
                onClick={() => selectChallenge(c)}
                className={`glass-panel p-4 text-left transition-all duration-300 ${
                  isActive ? "border-white/20 scale-[1.02]" : "border-border-subtle hover:border-white/10"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full"
                    style={{
                      color: DIFFICULTY_COLORS[c.difficulty],
                      background: DIFFICULTY_COLORS[c.difficulty] + "15",
                      border: `1px solid ${DIFFICULTY_COLORS[c.difficulty]}30`,
                    }}
                  >
                    {c.difficulty}
                  </span>
                  {completed && (
                    <span className="text-sm">
                      {"⭐".repeat(completed.stars)}{"☆".repeat(3 - completed.stars)}
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-sm mb-1" style={{ color: c.color }}>
                  {c.title}
                </h3>
                <p className="text-text-dim text-xs leading-relaxed line-clamp-2">{c.description}</p>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Challenge Workspace */}
        <motion.div {...fadeUp(0.2)} className="lg:col-span-2">
          {!selectedChallenge ? (
            <div className="glass-panel p-12 flex flex-col items-center justify-center min-h-[400px]">
              <div className="text-4xl mb-4">🎯</div>
              <p className="text-text-dim font-mono text-sm text-center">
                Select a challenge from the left to begin
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {/* Challenge header */}
              <div className="glass-panel p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xl font-bold" style={{ color: selectedChallenge.color }}>
                    {selectedChallenge.title}
                  </h2>
                  <span className="font-mono text-xs text-text-dim">
                    Max {selectedChallenge.max_gates} gates
                  </span>
                </div>
                <p className="text-text-secondary text-sm leading-relaxed mb-3">{selectedChallenge.description}</p>
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="font-mono text-xs text-quantum-amber hover:text-quantum-amber/80 transition-colors"
                >
                  {showHint ? "🙈 Hide Hint" : "💡 Show Hint"}
                </button>
                <AnimatePresence>
                  {showHint && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="text-quantum-amber/70 text-sm italic mt-2"
                    >
                      {selectedChallenge.hint}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Target vs Your state */}
              <div className="grid grid-cols-2 gap-4">
                <div className="glass-panel p-4 flex flex-col items-center">
                  <h3 className="font-mono text-xs text-text-dim uppercase tracking-widest mb-2">🎯 Target</h3>
                  <BlochSphere3D
                    blochVector={selectedChallenge.target}
                    color={selectedChallenge.color}
                    label="Target"
                    size={180}
                  />
                </div>
                <div className="glass-panel p-4 flex flex-col items-center">
                  <h3 className="font-mono text-xs text-text-dim uppercase tracking-widest mb-2">🧪 Yours</h3>
                  {checkResult?.user_vector ? (
                    <BlochSphere3D
                      blochVector={checkResult.user_vector}
                      color="#ffffff"
                      label="Result"
                      size={180}
                    />
                  ) : (
                    <div className="w-[180px] h-[180px] flex items-center justify-center text-text-dim font-mono text-xs border border-border-subtle rounded-2xl">
                      Build & check →
                    </div>
                  )}
                </div>
              </div>

              {/* Gate palette + circuit */}
              <div className="glass-panel p-4">
                <div className="flex items-center gap-2 mb-3">
                  <p className="font-mono text-[10px] text-text-dim uppercase tracking-widest">Gates</p>
                  <span className="font-mono text-[10px] text-text-dim">
                    ({circuit.length}/{selectedChallenge.max_gates})
                  </span>
                </div>
                <div className="flex gap-2 flex-wrap mb-4">
                  {GATE_PALETTE.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => addGate(g.id)}
                      disabled={circuit.length >= selectedChallenge.max_gates}
                      className="w-12 h-12 rounded-xl border border-border-subtle font-mono text-lg font-bold transition-all hover:scale-105 disabled:opacity-30 disabled:hover:scale-100"
                      style={{
                        color: g.color,
                        background: g.color + "10",
                        borderColor: g.color + "30",
                      }}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>

                {/* Current circuit */}
                <div className="flex items-center gap-2 mb-4 min-h-[48px]">
                  <span className="font-mono text-xs text-text-dim w-8">Q0</span>
                  <div className="flex items-center gap-1 flex-grow relative">
                    <div className="absolute inset-y-1/2 left-0 right-0 h-[2px] bg-border-subtle -translate-y-1/2" />
                    {circuit.map((op, idx) => {
                      const gateInfo = GATE_PALETTE.find((g) => g.id === op.gate);
                      return (
                        <motion.div
                          key={idx}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-10 h-10 rounded-lg border font-mono text-sm font-bold flex items-center justify-center relative z-10"
                          style={{
                            borderColor: (gateInfo?.color || "#fff") + "40",
                            background: (gateInfo?.color || "#fff") + "15",
                            color: gateInfo?.color || "#fff",
                          }}
                        >
                          {op.gate}
                        </motion.div>
                      );
                    })}
                    {circuit.length === 0 && (
                      <span className="relative z-10 text-text-dim text-xs font-mono italic pl-2">
                        click gates above ↑
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button onClick={removeLastGate} disabled={circuit.length === 0} className="px-3 py-1.5 rounded-lg font-mono text-xs border border-border-subtle text-text-dim hover:text-text-secondary transition-all disabled:opacity-30">
                    Undo
                  </button>
                  <button onClick={clearCircuit} disabled={circuit.length === 0} className="px-3 py-1.5 rounded-lg font-mono text-xs border border-border-subtle text-text-dim hover:text-quantum-pink hover:border-quantum-pink/30 transition-all disabled:opacity-30">
                    Clear
                  </button>
                  <button
                    onClick={checkSolution}
                    disabled={checking || circuit.length === 0}
                    className="btn-quantum !py-1.5 !px-4 !text-xs ml-auto"
                  >
                    {checking ? "Checking..." : "🧪 Check Solution"}
                  </button>
                </div>
              </div>

              {/* Result */}
              <AnimatePresence>
                {checkResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`glass-panel p-5 border ${
                      checkResult.passed ? "border-quantum-green/30" : "border-quantum-pink/20"
                    }`}
                  >
                    {checkResult.passed ? (
                      <div className="text-center">
                        <div className="text-4xl mb-2">🎉</div>
                        <h3 className="text-quantum-green font-bold text-xl mb-1">Challenge Complete!</h3>
                        <p className="text-text-secondary text-sm mb-2">
                          Fidelity: {checkResult.fidelity}% · Gates used: {checkResult.gate_count}
                        </p>
                        <p className="text-2xl">
                          {checkResult.gate_count <= selectedChallenge.max_gates ? "⭐⭐⭐" : checkResult.gate_count <= selectedChallenge.max_gates + 1 ? "⭐⭐☆" : "⭐☆☆"}
                        </p>
                      </div>
                    ) : (
                      <div className="text-center">
                        <div className="text-2xl mb-2">🤔</div>
                        <h3 className="text-quantum-pink font-bold text-lg mb-1">Not quite!</h3>
                        <p className="text-text-secondary text-sm">
                          Fidelity: {checkResult.fidelity}% — you need ≥95% to pass. Keep trying!
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
