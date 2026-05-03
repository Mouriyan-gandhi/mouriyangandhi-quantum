"use client";

import QuantumSimulator from "@/components/QuantumSimulator";
import { motion } from "framer-motion";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 25 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const }
});

const steps = [
  { num: "01", text: "Apply Hadamard gate (H) to Qubit 0 → creates 50/50 superposition" },
  { num: "02", text: "Apply CNOT gate with Q0 as control, Q1 as target → entangles them" },
  { num: "03", text: "Result: |Φ+⟩ = (|00⟩ + |11⟩)/√2 — they always match when measured" },
];

export default function BellStatePage() {
  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Hero */}
      <motion.div {...fadeUp(0)} className="glass-panel p-8 border-glow-pink relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-quantum-pink/5 rounded-full blur-[80px]" />
        <div className="relative z-10">
          <span className="chip mb-4"><span className="dot" style={{background:'#ff3c8e',boxShadow:'0 0 8px #ff3c8e'}}/>PROTOCOL</span>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">
            Bell State <span className="text-quantum-pink">Entanglement</span>
          </h1>
          <p className="text-text-secondary text-lg max-w-2xl leading-relaxed">
            Two qubits fundamentally intertwined — measuring one instantly defines the other, <em>regardless of distance</em>.
          </p>
        </div>
      </motion.div>

      {/* Theory + Fun Fact */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
        <motion.div {...fadeUp(0.15)} className="md:col-span-3 glass-panel p-6 flex flex-col gap-5">
          <h2 className="font-mono text-xs text-text-dim uppercase tracking-widest">How It Works</h2>
          <div className="flex flex-col gap-4">
            {steps.map((s, i) => (
              <motion.div key={i} {...fadeUp(0.25 + i * 0.1)} className="flex items-start gap-3">
                <div className="step-number">{s.num}</div>
                <p className="text-text-secondary text-sm leading-relaxed pt-1">{s.text}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div {...fadeUp(0.3)} className="md:col-span-2 glass-panel p-6 flex flex-col gap-4 bg-[radial-gradient(circle_at_80%_20%,rgba(255,60,142,0.06),transparent)]">
          <h2 className="font-mono text-xs text-quantum-pink uppercase tracking-widest">💡 Fun Fact</h2>
          <p className="text-text-secondary text-sm leading-relaxed italic">
            Einstein absolutely hated this and called it &ldquo;spooky action at a distance.&rdquo; He thought quantum mechanics was capping. Spoiler: the universe IS inherently spooky, and entanglement is literally the wifi of quantum computers.
          </p>
          <div className="mt-auto pt-4 border-t border-border-subtle">
            <p className="font-mono text-[10px] text-text-dim uppercase tracking-widest">Key Insight</p>
            <p className="text-text-secondary text-sm mt-1">Entanglement ≠ communication. No information travels FTL.</p>
          </div>
        </motion.div>
      </div>

      {/* Simulator */}
      <motion.div {...fadeUp(0.4)}>
        <QuantumSimulator algorithmId="bell_state" accentColor="#ff3c8e" />
      </motion.div>
    </div>
  );
}
