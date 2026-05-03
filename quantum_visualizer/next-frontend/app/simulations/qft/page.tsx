"use client";

import QuantumSimulator from "@/components/QuantumSimulator";
import { motion } from "framer-motion";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 25 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const }
});

const steps = [
  { num: "01", text: "Prepare input state |001⟩ — a simple computational basis state" },
  { num: "02", text: "Apply Hadamard + Controlled-Phase rotation gates to each qubit sequentially" },
  { num: "03", text: "Swap qubit order to produce the correct transform output" },
  { num: "04", text: "Result: phases encode binary fractions of the input — visible on Bloch spheres" },
];

export default function QFTPage() {
  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Hero */}
      <motion.div {...fadeUp(0)} className="glass-panel p-8 border-glow-blue relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-quantum-blue/5 rounded-full blur-[80px]" />
        <div className="relative z-10">
          <span className="chip mb-4" style={{borderColor:'rgba(0,180,255,0.15)',background:'rgba(0,180,255,0.06)',color:'#00b4ff'}}>
            <span className="dot" style={{background:'#00b4ff',boxShadow:'0 0 8px #00b4ff'}}/>TRANSFORM
          </span>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">
            Quantum Fourier <span className="text-quantum-blue">Transform</span>
          </h1>
          <p className="text-text-secondary text-lg max-w-2xl leading-relaxed">
            Map quantum states into the frequency domain. The mathematical backbone behind Shor&apos;s algorithm.
          </p>
        </div>
      </motion.div>

      {/* Theory + Fun Fact */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
        <motion.div {...fadeUp(0.15)} className="md:col-span-3 glass-panel p-6 flex flex-col gap-5">
          <h2 className="font-mono text-xs text-text-dim uppercase tracking-widest">Transform Steps</h2>
          <div className="flex flex-col gap-4">
            {steps.map((s, i) => (
              <motion.div key={i} {...fadeUp(0.25 + i * 0.1)} className="flex items-start gap-3">
                <div className="step-number" style={{borderColor:'rgba(0,180,255,0.2)',background:'rgba(0,180,255,0.1)',color:'#00b4ff'}}>{s.num}</div>
                <p className="text-text-secondary text-sm leading-relaxed pt-1">{s.text}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div {...fadeUp(0.3)} className="md:col-span-2 glass-panel p-6 flex flex-col gap-4 bg-[radial-gradient(circle_at_80%_20%,rgba(0,180,255,0.06),transparent)]">
          <h2 className="font-mono text-xs text-quantum-blue uppercase tracking-widest">💡 Fun Fact</h2>
          <p className="text-text-secondary text-sm leading-relaxed italic">
            All your DMs, banking, and online security rely on RSA encryption. QFT is the math backbone of Shor&apos;s algorithm, which can break RSA by finding prime factors exponentially faster. QFT is literally the final boss of modern cryptography.
          </p>
          <div className="mt-auto pt-4 border-t border-border-subtle">
            <p className="font-mono text-[10px] text-text-dim uppercase tracking-widest">Key Difference</p>
            <p className="text-text-secondary text-sm mt-1">Unlike classical FFT, QFT operates on quantum amplitude phases, not classical values.</p>
          </div>
        </motion.div>
      </div>

      {/* Simulator */}
      <motion.div {...fadeUp(0.4)}>
        <QuantumSimulator algorithmId="qft" accentColor="#00b4ff" />
      </motion.div>
    </div>
  );
}
