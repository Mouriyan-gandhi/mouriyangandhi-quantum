"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } }
};

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }
};

const cards = [
  {
    id: "bell-state",
    title: "Bell State",
    subtitle: "Entanglement",
    desc: "Two qubits bound by quantum fate. Measure one — the other responds instantly across any distance.",
    qubits: 2,
    color: "quantum-pink",
    borderClass: "hover:border-quantum-pink/30",
    bgGlow: "radial-gradient(circle at 30% 30%, rgba(255,60,142,0.08), transparent 60%)",
    step: "01",
  },
  {
    id: "teleportation",
    title: "Teleportation",
    subtitle: "State Transfer",
    desc: "Transfer quantum information without moving particles. Uses entanglement + classical bits.",
    qubits: 3,
    color: "quantum-amber",
    borderClass: "hover:border-quantum-amber/30",
    bgGlow: "radial-gradient(circle at 70% 30%, rgba(255,190,11,0.08), transparent 60%)",
    step: "02",
  },
  {
    id: "grover",
    title: "Grover's Search",
    subtitle: "Amplitude Amplification",
    desc: "Find the needle in the haystack in √N time. The quantum advantage for unstructured search.",
    qubits: 2,
    color: "quantum-green",
    borderClass: "hover:border-quantum-green/30",
    bgGlow: "radial-gradient(circle at 30% 70%, rgba(0,255,170,0.08), transparent 60%)",
    step: "03",
  },
  {
    id: "qft",
    title: "Quantum Fourier",
    subtitle: "Transform",
    desc: "Convert quantum states to frequency space. The backbone of Shor's algorithm that breaks RSA.",
    qubits: 3,
    color: "quantum-blue",
    borderClass: "hover:border-quantum-blue/30",
    bgGlow: "radial-gradient(circle at 70% 70%, rgba(0,180,255,0.08), transparent 60%)",
    step: "04",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col items-center min-h-[85vh] py-8">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="text-center max-w-4xl mb-20"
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

        <h1 className="text-6xl md:text-8xl font-bold tracking-tight leading-[0.95] mb-8">
          <span className="text-gradient-hero">Visualize</span>
          <br />
          <span className="text-text-secondary font-light">the Quantum Realm</span>
        </h1>

        <p className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto leading-relaxed">
          Stop reading textbooks. <span className="text-text-primary font-medium">Understand quantum algorithms</span> through
          interactive 3D Bloch sphere simulations and real-time probability analysis.
        </p>
      </motion.div>

      {/* Algorithm Grid */}
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full max-w-5xl"
      >
        {cards.map((c) => (
          <motion.div key={c.id} variants={fadeUp}>
            <Link href={`/simulations/${c.id}`} className="block group">
              <div 
                className={`glass-panel p-7 h-full border border-border-subtle ${c.borderClass} transition-all duration-500 relative overflow-hidden`}
                style={{ background: c.bgGlow }}
              >
                {/* Step Number */}
                <div className="flex items-center justify-between mb-5">
                  <div className="step-number">{c.step}</div>
                  <span className="font-mono text-xs text-text-dim">{c.qubits} QUBITS</span>
                </div>

                {/* Title */}
                <h2 className="text-2xl font-bold mb-1 tracking-tight">{c.title}</h2>
                <p className={`text-${c.color} font-mono text-sm mb-4 tracking-wider uppercase`}>{c.subtitle}</p>
                
                {/* Description */}
                <p className="text-text-secondary text-sm leading-relaxed">{c.desc}</p>

                {/* Hover Arrow */}
                <div className="mt-6 flex items-center gap-2 text-xs font-mono text-text-dim group-hover:text-text-primary transition-all duration-300">
                  <span className="group-hover:tracking-widest transition-all duration-500">RUN SIMULATION</span>
                  <span className="group-hover:translate-x-2 transition-transform duration-300">→</span>
                </div>

                {/* Decorative shimmer line on hover */}
                <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
