"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import XRBlochSphere from "@/components/visualizers/XRBlochSphere";

const GATES = ["H", "X", "Z", "T", "Reset"] as const;
type Gate = (typeof GATES)[number];

const GATE_COPY: Record<Gate, { title: string; blurb: string }> = {
  H: { title: "Hadamard (H)", blurb: "Superposition: split reality into possibilities." },
  X: { title: "Pauli‑X (X)", blurb: "Flip: |0⟩ ↔ |1⟩ (quantum NOT)." },
  Z: { title: "Pauli‑Z (Z)", blurb: "Phase: invert |1⟩’s sign (invisible, but real)." },
  T: { title: "T gate (T)", blurb: "Quarter‑turn phase: a key ingredient for universality." },
  Reset: { title: "Reset", blurb: "Return to certainty: collapse back to |0⟩." },
};

export default function GateARLearningPage() {
  const router = useRouter();

  const [picked, setPicked] = useState<Gate>("H");
  const [immersive, setImmersive] = useState(false);
  const current = useMemo(() => GATE_COPY[picked], [picked]);

  useEffect(() => {
    const gateFromURL = new URLSearchParams(window.location.search).get("gate");
    const normalized = (gateFromURL ?? "H").toUpperCase();
    const nextGate = GATES.includes(normalized as Gate) ? (normalized as Gate) : "H";
    setPicked(nextGate);
  }, []);

  const pickGate = (gate: Gate) => {
    setPicked(gate);
    router.replace(`/simulations/gate-ar?gate=${encodeURIComponent(gate)}`);
  };

  return (
    <div className="min-h-[85vh] w-full max-w-7xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-4xl font-bold tracking-tight text-glow text-amber-500">
          Gate Learning (AR/VR)
        </h1>
        <p className="text-text-secondary max-w-3xl">
          Pick a gate to enter its learning world. Use your laptop keys to move: <strong>WASD</strong> / arrows, <strong>Q/E</strong> for down/up.
        </p>
      </div>

      <div className={`grid gap-6 items-stretch ${immersive ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-[380px_1fr]"}`}>
        {!immersive && (
        <aside className="bg-card border border-border-subtle rounded-2xl p-5">
          <div className="mb-4">
            <div className="font-mono text-[10px] uppercase tracking-widest text-text-dim">Selected Gate</div>
            <div className="text-2xl font-bold">{current.title}</div>
            <div className="text-sm text-text-secondary mt-1">{current.blurb}</div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {GATES.map((g) => {
              const isActive = picked === g;
              return (
                <button
                  key={g}
                  onClick={() => pickGate(g)}
                  className={[
                    "rounded-xl border px-4 py-3 text-left transition-all",
                    "bg-surface hover:bg-surface-hover",
                    isActive ? "border-amber-500/60 shadow-[0_0_0_1px_rgba(245,158,11,0.25)]" : "border-border-subtle",
                  ].join(" ")}
                >
                  <div className="font-mono text-sm font-bold">{g}</div>
                  <div className="text-[11px] text-text-dim mt-1">{GATE_COPY[g].title}</div>
                </button>
              );
            })}
          </div>

          <div className="mt-5 rounded-xl border border-white/10 bg-black/40 p-4">
            <div className="font-semibold text-sm mb-2">Controls</div>
            <div className="text-xs text-gray-200/90 leading-relaxed">
              <div><strong>W / ↑</strong>: forward</div>
              <div><strong>S / ↓</strong>: backward</div>
              <div><strong>A / ←</strong>: left</div>
              <div><strong>D / →</strong>: right</div>
              <div><strong>Q</strong>: down, <strong>E</strong>: up</div>
              <div className="mt-2 text-[11px] text-gray-300">
                Tip: Click the gate buttons inside the XR scene too — they also switch worlds.
              </div>
            </div>
          </div>
        </aside>
        )}

        <section className="min-h-[640px] bg-void rounded-2xl border border-border-subtle overflow-hidden">
          <XRBlochSphere initialWorld={picked} onImmersiveChange={setImmersive} />
        </section>
      </div>
    </div>
  );
}

