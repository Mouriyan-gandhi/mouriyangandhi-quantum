"use client";

import QuantumSimulator from "@/components/QuantumSimulator";
import { motion } from "framer-motion";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 25 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const }
});

const steps = [
  { num: "01", text: "Alice and Bob share a pre-entangled Bell pair (Qubits 1 & 2)" },
  { num: "02", text: "Alice entangles her unknown state (Qubit 0) with her half, then measures both" },
  { num: "03", text: "Alice sends 2 classical bits to Bob over a normal channel" },
  { num: "04", text: "Bob applies X and/or Z corrections → his qubit becomes Alice's original state" },
];

export default function TeleportationPage() {
  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Hero */}
      <motion.div {...fadeUp(0)} className="glass-panel p-8 border-glow-amber relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-quantum-amber/5 rounded-full blur-[80px]" />
        <div className="relative z-10">
          <span className="chip mb-4"><span className="dot" style={{background:'#ffbe0b',boxShadow:'0 0 8px #ffbe0b'}}/>PROTOCOL</span>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">
            Quantum <span className="text-quantum-amber">Teleportation</span>
          </h1>
          <p className="text-text-secondary text-lg max-w-2xl leading-relaxed">
            Transfer quantum information without moving particles. Powered by entanglement and classical communication.
          </p>
        </div>
      </motion.div>

      {/* Theory + Fun Fact */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
        <motion.div {...fadeUp(0.15)} className="md:col-span-3 glass-panel p-6 flex flex-col gap-5">
          <h2 className="font-mono text-xs text-text-dim uppercase tracking-widest">The Protocol</h2>
          <div className="flex flex-col gap-4">
            {steps.map((s, i) => (
              <motion.div key={i} {...fadeUp(0.25 + i * 0.1)} className="flex items-start gap-3">
                <div className="step-number">{s.num}</div>
                <p className="text-text-secondary text-sm leading-relaxed pt-1">{s.text}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div {...fadeUp(0.3)} className="md:col-span-2 glass-panel p-6 flex flex-col gap-4 bg-[radial-gradient(circle_at_80%_20%,rgba(255,190,11,0.06),transparent)]">
          <h2 className="font-mono text-xs text-quantum-amber uppercase tracking-widest">💡 Fun Fact</h2>
          <p className="text-text-secondary text-sm leading-relaxed italic">
            You might think teleportation = FTL communication. Big nope. Alice STILL has to text Bob her classical results over normal wifi or fiber. The universe&apos;s speed limit (light) remains unbothered.
          </p>
          <div className="mt-auto pt-4 border-t border-border-subtle">
            <p className="font-mono text-[10px] text-text-dim uppercase tracking-widest">No-Cloning Theorem</p>
            <p className="text-text-secondary text-sm mt-1">You can&apos;t copy a quantum state. That&apos;s why we teleport instead.</p>
          </div>
        </motion.div>
      </div>

      {/* Simulator */}
      <motion.div {...fadeUp(0.4)}>
        <QuantumSimulator algorithmId="quantum_teleportation" accentColor="#ffbe0b" />
      </motion.div>
    </div>
  );
}
