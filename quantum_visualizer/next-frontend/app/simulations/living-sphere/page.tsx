"use client";

import React, { useState } from "react";
import BlochSphere3D from "@/components/BlochSphere3D";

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
};

function applyGate(a: Complex, b: Complex, gateName: string) {
  const m = GATES[gateName];
  if (!m) return { a, b };
  const newA = add(mul(m[0][0], a), mul(m[0][1], b));
  const newB = add(mul(m[1][0], a), mul(m[1][1], b));
  return { a: newA, b: newB };
}

// Convert complex amplitudes to Bloch vector (x, y, z)
// |psi> = a|0> + b|1> = cos(theta/2)|0> + e^{i phi} sin(theta/2)|1>
// x = 2 * Re(a * b*)
// y = 2 * Im(a * b*)
// z = |a|^2 - |b|^2
function stateToBloch(a: Complex, b: Complex) {
  const bStar = { re: b.re, im: -b.im };
  const a_bStar = mul(a, bStar);
  
  const x = 2 * a_bStar.re;
  const y = 2 * a_bStar.im;
  const z = (a.re*a.re + a.im*a.im) - (b.re*b.re + b.im*b.im);
  
  return { x, y, z };
}

export default function LivingSpherePage() {
  const [a, setA] = useState<Complex>({ re: 1, im: 0 });
  const [b, setB] = useState<Complex>({ re: 0, im: 0 });

  const p0 = a.re * a.re + a.im * a.im;
  const p1 = b.re * b.re + b.im * b.im;

  const blochVector = stateToBloch(a, b);

  const handleGate = (gate: string) => {
    const res = applyGate(a, b, gate);
    // Normalize to prevent floating point drift
    const norm = Math.sqrt(res.a.re**2 + res.a.im**2 + res.b.re**2 + res.b.im**2);
    setA({ re: res.a.re / norm, im: res.a.im / norm });
    setB({ re: res.b.re / norm, im: res.b.im / norm });
  };

  const handleReset = () => {
    setA({ re: 1, im: 0 });
    setB({ re: 0, im: 0 });
  };

  return (
    <div className="flex flex-col lg:flex-row items-center justify-center gap-12 min-h-[80vh] w-full p-4 max-w-6xl mx-auto">
      {/* 3D Visualization */}
      <div className="flex-1 flex justify-center">
        <BlochSphere3D 
          blochVector={blochVector} 
          color="#f59e0b" // warm amber glow
          size={500} 
        />
      </div>

      {/* Control Panel */}
      <div className="flex-1 w-full max-w-md flex flex-col gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2 text-glow text-amber-500">Living Sphere</h1>
          <p className="text-text-secondary text-sm">
            Drag the sphere to rotate. The state vector glows warmly, while the translucent glass shell gives a truly 3D feel.
          </p>
        </div>

        <div className="glass-panel p-6 flex flex-col gap-6">
          {/* Qubit State */}
          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-widest text-text-dim mb-4">Qubit State</h3>
            <div className="flex flex-col gap-4">
              <div className="relative h-6 bg-surface rounded-full overflow-hidden border border-border-subtle">
                <div 
                  className="absolute top-0 left-0 h-full bg-[#00ffaa] transition-all duration-300"
                  style={{ width: `${p0 * 100}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-center font-mono text-xs z-10 font-bold mix-blend-difference text-white">
                  |0⟩ : {Math.round(p0 * 100)}%
                </span>
              </div>
              <div className="relative h-6 bg-surface rounded-full overflow-hidden border border-border-subtle">
                <div 
                  className="absolute top-0 left-0 h-full bg-[#ff3c8e] transition-all duration-300"
                  style={{ width: `${p1 * 100}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-center font-mono text-xs z-10 font-bold mix-blend-difference text-white">
                  |1⟩ : {Math.round(p1 * 100)}%
                </span>
              </div>
            </div>
          </div>

          {/* Bloch Coordinates */}
          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-widest text-text-dim mb-4">Coordinates</h3>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-surface border border-border-subtle rounded-lg p-2 text-center">
                <span className="text-text-dim text-[10px] block mb-1">X</span>
                <span className="font-mono text-sm">{blochVector.x.toFixed(2)}</span>
              </div>
              <div className="bg-surface border border-border-subtle rounded-lg p-2 text-center">
                <span className="text-text-dim text-[10px] block mb-1">Y</span>
                <span className="font-mono text-sm">{blochVector.y.toFixed(2)}</span>
              </div>
              <div className="bg-surface border border-border-subtle rounded-lg p-2 text-center">
                <span className="text-text-dim text-[10px] block mb-1">Z</span>
                <span className="font-mono text-sm">{blochVector.z.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Gates */}
          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-widest text-text-dim mb-4">Gates</h3>
            <div className="grid grid-cols-4 gap-2">
              {["H", "X", "Z", "T"].map(g => (
                <button
                  key={g}
                  onClick={() => handleGate(g)}
                  className="py-3 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 font-mono font-bold transition-all"
                >
                  {g}
                </button>
              ))}
            </div>
            <button
              onClick={handleReset}
              className="w-full mt-3 py-3 rounded-xl border border-border-subtle bg-surface hover:bg-surface-hover font-mono text-sm transition-all"
            >
              Reset |0⟩
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
