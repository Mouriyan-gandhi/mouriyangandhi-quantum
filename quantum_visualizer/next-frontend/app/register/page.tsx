"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { createPlayer, playerExists } from "@/lib/playerStore";

const INTRO_LINES = [
  "INITIALIZING Q-CORP NEURAL LINK...",
  "SCANNING MULTIVERSE INTEGRITY... ██████░░ 78%",
  "WARNING: QUANTUM DECOHERENCE DETECTED",
  "OPERATOR RECRUITMENT PROTOCOL: ACTIVATED",
];

type KnowledgeLevel = "beginner" | "intermediate" | "enthusiast";

const KNOWLEDGE_OPTIONS: { id: KnowledgeLevel; label: string; desc: string; emoji: string }[] = [
  { id: "beginner", label: "Curious Beginner", desc: "I know nothing about quantum — teach me everything!", emoji: "🌱" },
  { id: "intermediate", label: "I Know Some Physics", desc: "I've heard of superposition and qubits but want to learn more.", emoji: "⚡" },
  { id: "enthusiast", label: "Quantum Enthusiast", desc: "I've studied quantum mechanics and want hands-on practice.", emoji: "🧠" },
];

export default function RegisterPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<"intro" | "form">("intro");
  const [introLine, setIntroLine] = useState(0);
  const [name, setName] = useState("");
  const [knowledge, setKnowledge] = useState<KnowledgeLevel>("beginner");
  const [error, setError] = useState("");

  // Redirect if already registered
  useEffect(() => {
    if (playerExists()) router.push("/quest");
  }, [router]);

  // Intro sequence
  useEffect(() => {
    if (phase !== "intro") return;
    const timer = setInterval(() => {
      setIntroLine((prev) => {
        if (prev >= INTRO_LINES.length - 1) {
          clearInterval(timer);
          setTimeout(() => setPhase("form"), 800);
          return prev;
        }
        return prev + 1;
      });
    }, 1200);
    return () => clearInterval(timer);
  }, [phase]);

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Operator ID required");
      return;
    }
    if (trimmed.length < 2) {
      setError("Minimum 2 characters");
      return;
    }
    createPlayer(trimmed, knowledge);
    router.push("/quest");
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      {phase === "intro" && (
        <div className="max-w-xl w-full">
          {INTRO_LINES.slice(0, introLine + 1).map((line, i) => (
            <motion.p
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
              className={`font-mono text-sm mb-3 ${
                line.includes("WARNING") ? "text-quantum-pink" : "text-quantum-green"
              }`}
              style={{
                textShadow: line.includes("WARNING")
                  ? "0 0 10px rgba(255,60,142,0.4)"
                  : "0 0 10px rgba(0,255,170,0.3)",
              }}
            >
              &gt; {line}
              {i === introLine && (
                <span className="inline-block w-2 h-4 ml-1 bg-quantum-green animate-pulse" />
              )}
            </motion.p>
          ))}
        </div>
      )}

      {phase === "form" && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-lg w-full"
        >
          <div className="glass-panel p-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-quantum-green/40 to-transparent" />

            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, delay: 0.2 }}
                className="text-5xl mb-4"
              >
                ⚛️
              </motion.div>
              <h1 className="text-3xl font-bold tracking-tight mb-2">
                Welcome to <span className="text-quantum-green">QuantumQuest</span>
              </h1>
              <p className="text-text-secondary text-sm">Register your Operator profile to begin</p>
            </div>

            {/* Operator ID */}
            <div className="mb-6">
              <label className="font-mono text-[10px] uppercase tracking-widest text-text-dim block mb-2">
                Operator ID
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); setError(""); }}
                placeholder="Enter your codename..."
                maxLength={20}
                className="w-full px-4 py-3 rounded-xl bg-surface-raised border border-border-subtle text-text-primary font-mono text-sm focus:outline-none focus:border-quantum-green/40 transition-colors placeholder:text-text-dim"
                autoFocus
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              />
              {error && <p className="text-quantum-pink text-xs font-mono mt-1">{error}</p>}
            </div>

            {/* Knowledge Level */}
            <div className="mb-8">
              <label className="font-mono text-[10px] uppercase tracking-widest text-text-dim block mb-3">
                Experience Level
              </label>
              <div className="flex flex-col gap-2">
                {KNOWLEDGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setKnowledge(opt.id)}
                    className={`p-3 rounded-xl border text-left transition-all duration-300 ${
                      knowledge === opt.id
                        ? "border-quantum-green/40 bg-quantum-green/5"
                        : "border-border-subtle hover:border-white/10"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{opt.emoji}</span>
                      <div>
                        <p className={`text-sm font-bold ${knowledge === opt.id ? "text-quantum-green" : "text-text-primary"}`}>
                          {opt.label}
                        </p>
                        <p className="text-text-dim text-xs">{opt.desc}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button
              onClick={handleSubmit}
              className="btn-quantum w-full flex items-center justify-center gap-2"
            >
              🚀 Begin Quantum Training
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
