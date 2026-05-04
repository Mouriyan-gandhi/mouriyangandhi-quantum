"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Complex = { re: number; im: number };

const mul = (c1: Complex, c2: Complex): Complex => ({
  re: c1.re * c2.re - c1.im * c2.im,
  im: c1.re * c2.im + c1.im * c2.re,
});
const add = (c1: Complex, c2: Complex): Complex => ({
  re: c1.re + c2.re,
  im: c1.im + c2.im,
});

const GATES: Record<string, [[Complex, Complex], [Complex, Complex]]> = {
  H: [
    [{ re: 1 / Math.SQRT2, im: 0 }, { re: 1 / Math.SQRT2, im: 0 }],
    [{ re: 1 / Math.SQRT2, im: 0 }, { re: -1 / Math.SQRT2, im: 0 }],
  ],
  X: [
    [{ re: 0, im: 0 }, { re: 1, im: 0 }],
    [{ re: 1, im: 0 }, { re: 0, im: 0 }],
  ],
  Z: [
    [{ re: 1, im: 0 }, { re: 0, im: 0 }],
    [{ re: 0, im: 0 }, { re: -1, im: 0 }],
  ],
  T: [
    [{ re: 1, im: 0 }, { re: 0, im: 0 }],
    [{ re: 0, im: 0 }, { re: 1 / Math.SQRT2, im: 1 / Math.SQRT2 }],
  ],
  S: [
    [{ re: 1, im: 0 }, { re: 0, im: 0 }],
    [{ re: 0, im: 0 }, { re: 0, im: 1 }],
  ],
};

function applyGate(a: Complex, b: Complex, gateName: string) {
  const m = GATES[gateName];
  if (!m) return { a, b };
  const newA = add(mul(m[0][0], a), mul(m[0][1], b));
  const newB = add(mul(m[1][0], a), mul(m[1][1], b));
  return { a: newA, b: newB };
}

export default function WaveInterferometer() {
  const [a, setA] = useState<Complex>({ re: 1, im: 0 });
  const [b, setB] = useState<Complex>({ re: 0, im: 0 });
  
  const [collapsedResult, setCollapsedResult] = useState<string | null>(null);
  const [isMeasuring, setIsMeasuring] = useState(false);

  // Probabilities
  const p0 = a.re * a.re + a.im * a.im;
  const p1 = b.re * b.re + b.im * b.im;

  const handleGate = (gate: string) => {
    if (collapsedResult !== null) return;
    const res = applyGate(a, b, gate);
    setA(res.a);
    setB(res.b);
  };

  const handleReset = () => {
    setA({ re: 1, im: 0 });
    setB({ re: 0, im: 0 });
    setCollapsedResult(null);
    setIsMeasuring(false);
  };

  const handleMeasure = () => {
    if (collapsedResult !== null) return;
    setIsMeasuring(true);
    setTimeout(() => {
      const rand = Math.random();
      if (rand < p0) {
        setCollapsedResult("0");
        setA({ re: 1, im: 0 });
        setB({ re: 0, im: 0 });
      } else {
        setCollapsedResult("1");
        setA({ re: 0, im: 0 });
        setB({ re: 1, im: 0 });
      }
      setIsMeasuring(false);
    }, 800); // 800ms "crash" animation
  };

  // Generate SVG paths
  const generatePath = (isReal: boolean) => {
    let path = "M 0 100 "; // Middle of a 200px tall canvas
    const width = 1000; // coordinate space width
    for (let x = 0; x <= width; x += 5) {
      const t = x / width; // 0 to 1
      // phi0 = sin(pi * t), phi1 = sin(2 * pi * t)
      const phi0 = Math.sin(Math.PI * t);
      const phi1 = Math.sin(2 * Math.PI * t);
      
      let val = 0;
      if (isReal) {
        val = a.re * phi0 + b.re * phi1;
      } else {
        val = a.im * phi0 + b.im * phi1;
      }
      
      // amplitude scaling: standard sine wave is bounded by 1, scale to 80px visual height
      const y = 100 - val * 80;
      path += `L ${x} ${y} `;
    }
    return path;
  };

  const realPath = generatePath(true);
  const imPath = generatePath(false);

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto w-full p-4">
      {/* Metaphor Explanation */}
      <div className="bg-card rounded-lg p-6 border border-border-subtle">
        <h2 className="text-xl font-semibold mb-3 text-quantum-violet">🌊 Wave Interference Metaphor</h2>
        <p className="text-text-secondary mb-4">
          Quantum amplitudes behave like <span className="tooltip" title="Waves that can add together constructively or destructively">interfering waves</span>. 
          The <span className="tooltip" title="The 'height' of the wave, representing probability amplitude">amplitude</span> of each path contributes to the final probability through interference.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <h4 className="font-medium text-text-primary mb-2">Real Part (Cosine Waves)</h4>
            <p className="text-text-dim">Represents the cosine component of quantum amplitudes. Like light waves, these interfere to create bright and dark patterns.</p>
          </div>
          <div>
            <h4 className="font-medium text-text-primary mb-2">Imaginary Part (Sine Waves)</h4>
            <p className="text-text-dim">Represents the sine component. The phase difference between real and imaginary parts creates the full quantum interference effect.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Real Part Chart */}
        <div className="flex flex-col gap-2">
          <h3 className="font-mono text-[10px] uppercase tracking-widest text-text-dim">Real Part — Re(ψ)</h3>
          <div className="relative h-48 w-full border border-border-subtle rounded-2xl bg-surface/50 overflow-hidden">
            <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="absolute w-full h-full">
              {/* Center line */}
              <line x1="0" y1="100" x2="1000" y2="100" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
              {/* Wave */}
              <motion.path
                d={realPath}
                fill="none"
                stroke="#00b4ff"
                strokeWidth="4"
                className="transition-all duration-500 ease-out"
                style={{
                  filter: "drop-shadow(0px 0px 8px rgba(0, 180, 255, 0.4))",
                }}
              />
              {/* Shaded area */}
              <motion.path
                d={`${realPath} L 1000 100 L 0 100 Z`}
                fill="url(#realGradient)"
                className="transition-all duration-500 ease-out"
                opacity={0.3}
              />
              <defs>
                <linearGradient id="realGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00b4ff" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#00b4ff" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
            {isMeasuring && (
              <motion.div 
                className="absolute inset-0 bg-white"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.8, 0] }}
                transition={{ duration: 0.8 }}
              />
            )}
          </div>
        </div>

        {/* Imaginary Part Chart */}
        <div className="flex flex-col gap-2">
          <h3 className="font-mono text-[10px] uppercase tracking-widest text-text-dim">Imaginary Part — Im(ψ)</h3>
          <div className="relative h-48 w-full border border-border-subtle rounded-2xl bg-surface/50 overflow-hidden">
            <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="absolute w-full h-full">
              <line x1="0" y1="100" x2="1000" y2="100" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
              <motion.path
                d={imPath}
                fill="none"
                stroke="#ffbe0b"
                strokeWidth="4"
                className="transition-all duration-500 ease-out"
                style={{
                  filter: "drop-shadow(0px 0px 8px rgba(255, 190, 11, 0.4))",
                }}
              />
               <motion.path
                d={`${imPath} L 1000 100 L 0 100 Z`}
                fill="url(#imGradient)"
                className="transition-all duration-500 ease-out"
                opacity={0.3}
              />
              <defs>
                <linearGradient id="imGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffbe0b" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#ffbe0b" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
            {isMeasuring && (
              <motion.div 
                className="absolute inset-0 bg-white"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.8, 0] }}
                transition={{ duration: 0.8 }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Probabilities */}
      <div className="grid grid-cols-2 gap-6">
        <div className="glass-panel p-4 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute bottom-0 left-0 h-1 bg-[#00ffaa] transition-all duration-500" style={{ width: `${p0 * 100}%` }} />
          <span className="font-mono text-[10px] text-text-dim mb-1">P(|0⟩)</span>
          <span className="text-3xl font-bold tracking-tight text-[#00ffaa]">{Math.round(p0 * 100)}%</span>
        </div>
        <div className="glass-panel p-4 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute bottom-0 left-0 h-1 bg-[#ff3c8e] transition-all duration-500" style={{ width: `${p1 * 100}%` }} />
          <span className="font-mono text-[10px] text-text-dim mb-1">P(|1⟩)</span>
          <span className="text-3xl font-bold tracking-tight text-[#ff3c8e]">{Math.round(p1 * 100)}%</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {["H", "X", "Z", "T", "S"].map(g => (
          <button
            key={g}
            onClick={() => handleGate(g)}
            disabled={collapsedResult !== null || isMeasuring}
            className="px-6 py-3 rounded-xl border border-border-subtle bg-surface hover:bg-surface-hover font-mono text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {g} gate
          </button>
        ))}
        <div className="w-px h-8 bg-border-subtle mx-2" />
        <button
          onClick={handleReset}
          className="px-6 py-3 rounded-xl border border-border-subtle bg-surface hover:bg-surface-hover font-mono text-sm transition-all"
        >
          Reset |0⟩
        </button>
        <button
          onClick={handleMeasure}
          disabled={collapsedResult !== null || isMeasuring}
          className="px-6 py-3 rounded-xl border border-quantum-green/30 bg-quantum-green/10 text-quantum-green hover:bg-quantum-green/20 font-mono text-sm font-bold ml-auto transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ boxShadow: "0 0 15px rgba(0,255,170,0.1)" }}
        >
          Measure ⟨ψ|
        </button>
      </div>

      {/* Result Panel */}
      <AnimatePresence>
        {collapsedResult !== null && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="glass-panel p-6 border border-quantum-green/50 text-center relative overflow-hidden"
          >
             <div
              className="absolute inset-0 opacity-10"
              style={{
                background: `radial-gradient(circle at 50% 50%, #00ffaa, transparent 70%)`,
              }}
            />
            <h2 className="text-4xl font-bold tracking-tight text-quantum-green mb-2">
              Result: |{collapsedResult}⟩
            </h2>
            <p className="text-text-secondary text-sm">
              Measured |{collapsedResult}⟩! With {Math.round((collapsedResult === "0" ? p0 : p1) * 100)}% odds, the wave collapsed here.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
