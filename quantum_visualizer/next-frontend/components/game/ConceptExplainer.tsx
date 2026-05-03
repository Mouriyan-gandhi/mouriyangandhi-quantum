"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import type { ConceptStep } from "@/lib/gameData";

import BlochSphere3D from "@/components/BlochSphere3D";

const GATE_DEMO_VECTORS: Record<string, { x: number; y: number; z: number }> = {
  "": { x: 0, y: 0, z: 1 },
  H: { x: 1, y: 0, z: 0 },
  X: { x: 0, y: 0, z: -1 },
  "X,H": { x: -1, y: 0, z: 0 },
  "H,S": { x: 0, y: 1, z: 0 },
  "H,T": { x: 0.7071, y: 0.7071, z: 0 },
};

function getBlochForGates(gates: string[]): { x: number; y: number; z: number } {
  return GATE_DEMO_VECTORS[gates.join(",")] || { x: 0, y: 0, z: 1 };
}

interface ConceptExplainerProps {
  concepts: ConceptStep[];
  onComplete: () => void;
  chapterColor: string;
}

export default function ConceptExplainer({ concepts, onComplete, chapterColor }: ConceptExplainerProps) {
  const [currentStep, setCurrentStep] = useState(0);

  if (concepts.length === 0) {
    onComplete();
    return null;
  }

  const step = concepts[currentStep];
  if (!step) {
    return null; // Fallback if step goes out of bounds unexpectedly
  }

  const isLast = currentStep === concepts.length - 1;
  const blochVec = step.blochDemo ? getBlochForGates(step.blochDemo.gates) : { x: 0, y: 0, z: 1 };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center font-mono text-sm font-bold"
          style={{ background: `${chapterColor}15`, color: chapterColor, border: `1px solid ${chapterColor}30` }}>
          {currentStep + 1}
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-text-dim">
            Concept {currentStep + 1} of {concepts.length}
          </p>
          <h3 className="text-xl font-bold tracking-tight" style={{ color: chapterColor }}>{step.title}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="flex flex-col gap-4">
          <AnimatePresence mode="wait">
            <motion.div key={currentStep} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }} className="glass-panel p-6">
              <p className="text-text-secondary text-base leading-relaxed mb-4">{step.explanation}</p>
              {step.analogy && (
                <div className="p-4 rounded-xl border" style={{ borderColor: `${chapterColor}20`, background: `${chapterColor}05` }}>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-text-dim mb-2">💡 Real-World Analogy</p>
                  <p className="text-text-primary text-sm italic leading-relaxed">&ldquo;{step.analogy}&rdquo;</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="flex items-center gap-3">
            {currentStep > 0 && (
              <button onClick={() => setCurrentStep(p => p - 1)}
                className="px-4 py-2 rounded-xl font-mono text-xs uppercase tracking-widest border border-border-subtle text-text-dim hover:text-text-secondary transition-all">
                ← Back
              </button>
            )}
            <button onClick={() => isLast ? onComplete() : setCurrentStep(p => p + 1)}
              className="px-6 py-2.5 rounded-xl font-mono text-sm uppercase tracking-widest font-bold transition-all duration-300 hover:scale-105 ml-auto"
              style={{ background: chapterColor, color: "var(--color-void)", boxShadow: `0 0 20px ${chapterColor}30` }}>
              {isLast ? "Start Challenge →" : "Next Concept →"}
            </button>
          </div>
        </div>
        <div className="glass-panel p-6 flex flex-col items-center justify-center">
          <BlochSphere3D blochVector={blochVec} color={chapterColor} label="Demo" size={260} />
          {step.blochDemo && (
            <div className="mt-4 text-center">
              {step.blochDemo.gates.length > 0 && (
                <div className="flex items-center justify-center gap-2 mb-2">
                  <span className="font-mono text-[10px] text-text-dim">Gates:</span>
                  {step.blochDemo.gates.map((gate, i) => (
                    <span key={i} className="px-2 py-1 rounded-lg font-mono text-xs font-bold border"
                      style={{ color: chapterColor, borderColor: `${chapterColor}30`, background: `${chapterColor}10` }}>
                      {gate}
                    </span>
                  ))}
                </div>
              )}
              <p className="text-text-dim text-xs font-mono italic">{step.blochDemo.description}</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
