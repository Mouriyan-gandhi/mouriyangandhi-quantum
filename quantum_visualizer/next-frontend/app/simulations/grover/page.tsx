"use client";

import QuantumSimulator from "@/components/QuantumSimulator";
import { motion } from "framer-motion";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 25 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const }
});

const steps = [
  { num: "01", text: "Put all qubits into equal superposition with Hadamard gates" },
  { num: "02", text: "The Oracle flips the phase of the target state (|11⟩) to negative" },
  { num: "03", text: "The Diffuser inverts all amplitudes about the mean — boosting the target" },
  { num: "04", text: "Measure → target state has near-100% probability" },
];

export default function GroverPage() {
  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Hero */}
      <motion.div {...fadeUp(0)} className="glass-panel p-8 border-glow-green relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-quantum-green/5 rounded-full blur-[80px]" />
        <div className="relative z-10">
          <span className="chip mb-4"><span className="dot"/>ALGORITHM</span>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">
            Grover&apos;s <span className="text-quantum-green">Search</span>
          </h1>
          <p className="text-text-secondary text-lg max-w-2xl leading-relaxed">
            Finding a needle in a haystack with quadratic speedup. From O(N) to O(&#x221A;N) using amplitude amplification.
          </p>
        </div>
      </motion.div>

      {/* Theory + Fun Fact */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
        <motion.div {...fadeUp(0.15)} className="md:col-span-3 glass-panel p-6 flex flex-col gap-5">
          <h2 className="font-mono text-xs text-text-dim uppercase tracking-widest">Algorithm Steps</h2>
          <div className="flex flex-col gap-4">
            {steps.map((s, i) => (
              <motion.div key={i} {...fadeUp(0.25 + i * 0.1)} className="flex items-start gap-3">
                <div className="step-number">{s.num}</div>
                <p className="text-text-secondary text-sm leading-relaxed pt-1">{s.text}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div {...fadeUp(0.3)} className="md:col-span-2 glass-panel p-6 flex flex-col gap-4 bg-[radial-gradient(circle_at_80%_20%,rgba(0,255,170,0.06),transparent)]">
          <h2 className="font-mono text-xs text-quantum-green uppercase tracking-widest">💡 Fun Fact</h2>
          <p className="text-text-secondary text-sm leading-relaxed italic">
            If a hacker used a quantum computer with Grover&apos;s to brute-force your 256-bit AES key, the effective security drops to 128-bit. Still insanely hard, but a certified &ldquo;bruh&rdquo; moment for cybersecurity teams everywhere.
          </p>
          <div className="mt-auto pt-4 border-t border-border-subtle">
            <p className="font-mono text-[10px] text-text-dim uppercase tracking-widest">Optimal Iterations</p>
            <p className="text-text-secondary text-sm mt-1">For N items, repeat Oracle+Diffuser ~&#x03C0;&#x221A;N/4 times for peak probability.</p>
          </div>
        </motion.div>
      </div>

      {/* Simulator */}
      <motion.div {...fadeUp(0.4)}>
        <QuantumSimulator algorithmId="grovers_search" accentColor="#00ffaa" />
      </motion.div>
    </div>
  );
}
