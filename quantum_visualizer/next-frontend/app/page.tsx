"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } }
};

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } }
};

const FEATURES = [
  {
    emoji: "📖",
    title: "Story-Driven Learning",
    desc: "Each chapter tells a narrative. You're an Operator recruited by Q-Corp to save the multiverse from quantum decoherence.",
    color: "#00ffaa",
  },
  {
    emoji: "🎮",
    title: "Gamified Challenges",
    desc: "Solve quantum puzzles, earn stars, gain XP, and rank up from Novice to Reality Architect.",
    color: "#ffbe0b",
  },
  {
    emoji: "🌐",
    title: "Interactive 3D Bloch Spheres",
    desc: "Visualize qubit states in real-time 3D. See exactly how gates transform quantum states.",
    color: "#00b4ff",
  },
  {
    emoji: "⚡",
    title: "Real Quantum Simulation",
    desc: "Powered by IBM Qiskit. Real statevector simulation, real probabilities, real quantum computing.",
    color: "#9b5de5",
  },
];

export default function Home() {
  const [hasPlayer, setHasPlayer] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("quantumquest-player");
    setHasPlayer(!!saved);
  }, []);

  return (
    <div className="flex flex-col items-center min-h-[85vh] py-8">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="text-center max-w-4xl mb-12"
      >
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="chip mx-auto mb-8"
        >
          <span className="dot" />
          Powered by IBM Qiskit
        </motion.div>

        <h1 className="text-6xl md:text-8xl font-bold tracking-tight leading-[0.95] mb-6">
          <span className="text-gradient-hero">Quantum</span>
          <br />
          <span className="text-text-secondary font-light">Quest</span>
        </h1>

        <p className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto leading-relaxed mb-8">
          Stop reading textbooks. <span className="text-text-primary font-medium">Master quantum computing</span> through
          an immersive story-driven game with interactive 3D simulations and gamified challenges.
        </p>

        {/* CTA Buttons */}
        <div className="flex items-center justify-center gap-4 flex-wrap">
          {hasPlayer ? (
            <Link href="/quest" className="btn-quantum flex items-center gap-2 text-lg">
              🗺️ Continue Mission
            </Link>
          ) : (
            <Link href="/register" className="btn-quantum flex items-center gap-2 text-lg">
              🚀 Begin Your Journey
            </Link>
          )}
          <Link
            href="/playground"
            className="px-6 py-3.5 rounded-xl font-mono text-sm uppercase tracking-widest border border-border-subtle text-text-dim hover:text-quantum-violet hover:border-quantum-violet/30 transition-all duration-300"
          >
            🔧 Sandbox Mode
          </Link>
        </div>
      </motion.div>

      {/* Features Grid */}
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full max-w-5xl mb-12"
      >
        {FEATURES.map((f, i) => (
          <motion.div key={i} variants={fadeUp}>
            <div
              className="glass-panel p-7 h-full border border-border-subtle hover:border-opacity-40 transition-all duration-500 relative overflow-hidden group"
              style={{ background: `radial-gradient(circle at 30% 30%, ${f.color}06, transparent 60%)` }}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">{f.emoji}</span>
                <h3 className="text-xl font-bold tracking-tight">{f.title}</h3>
              </div>
              <p className="text-text-secondary text-sm leading-relaxed">{f.desc}</p>
              <div
                className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: `linear-gradient(90deg, transparent, ${f.color}40, transparent)` }}
              />
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Journey Preview */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="w-full max-w-5xl"
      >
        <p className="font-mono text-xs text-text-dim uppercase tracking-widest mb-5">
          Your Quantum Journey
        </p>
        <div className="glass-panel p-8 relative overflow-hidden">
          <div className="flex items-center justify-between gap-4 overflow-x-auto pb-2">
            {[
              { ch: "Ch 1", title: "The Qubit", icon: "⚛️", color: "#00ffaa" },
              { ch: "Ch 2", title: "Gates of Power", icon: "⚡", color: "#ffbe0b" },
              { ch: "Ch 3", title: "Entanglement", icon: "🔗", color: "#ff3c8e" },
              { ch: "Ch 4", title: "Teleportation", icon: "🌀", color: "#00b4ff" },
              { ch: "Ch 5", title: "The Search", icon: "🔍", color: "#ffbe0b" },
              { ch: "Ch 6", title: "Fourier's Secret", icon: "🌊", color: "#9b5de5" },
            ].map((ch, i, arr) => (
              <div key={i} className="flex items-center gap-3 shrink-0">
                <div className="flex flex-col items-center gap-1">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-xl border"
                    style={{ borderColor: `${ch.color}30`, background: `${ch.color}10` }}
                  >
                    {ch.icon}
                  </div>
                  <p className="font-mono text-[9px] text-text-dim">{ch.ch}</p>
                  <p className="text-xs font-bold text-center max-w-[80px] leading-tight">{ch.title}</p>
                </div>
                {i < arr.length - 1 && (
                  <div className="w-8 h-[2px] bg-border-subtle shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Quick Access */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="w-full max-w-5xl mt-8"
      >
        <p className="font-mono text-xs text-text-dim uppercase tracking-widest mb-5">
          Direct Simulations
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { href: "/simulations/waves", title: "Interfering Waves", color: "#00b4ff" },
            { href: "/simulations/living-sphere", title: "Living Sphere", color: "#f59e0b" },
            { href: "/simulations/grover-maze", title: "Grover's Maze", color: "#00ffaa" },
            { href: "/simulations/xr-bloch", title: "WebXR Sphere", color: "#ff3c8e" },
          ].map((s) => (
            <Link key={s.href} href={s.href} className="glass-panel p-4 text-center hover:border-white/10 transition-all group">
              <p className="font-bold text-sm mb-1" style={{ color: s.color }}>{s.title}</p>
              <p className="font-mono text-[10px] text-text-dim group-hover:text-text-secondary transition-colors">
                RUN →
              </p>
            </Link>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
