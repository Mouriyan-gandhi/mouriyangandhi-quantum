"use client";

import React, { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";

import BlochSphere3D from "@/components/BlochSphere3D";

const Plot = dynamic(() => import("react-plotly.js"), {
  ssr: false,
  loading: () => <div className="h-48 flex items-center justify-center text-text-dim font-mono text-sm">Loading...</div>,
});

const API_BASE = "http://127.0.0.1:8000";

interface GateOp {
  gate: string;
  qubits: number[];
  param?: number;
}

const SINGLE_GATES = [
  { id: "H", label: "H", desc: "Hadamard", color: "#00ffaa" },
  { id: "X", label: "X", desc: "Pauli-X (NOT)", color: "#ff3c8e" },
  { id: "Y", label: "Y", desc: "Pauli-Y", color: "#ffbe0b" },
  { id: "Z", label: "Z", desc: "Pauli-Z", color: "#00b4ff" },
  { id: "T", label: "T", desc: "T gate (π/8)", color: "#9b5de5" },
  { id: "S", label: "S", desc: "S gate (π/4)", color: "#9b5de5" },
];

const MULTI_GATES = [
  { id: "CX", label: "CX", desc: "CNOT", color: "#00ffaa" },
  { id: "CZ", label: "CZ", desc: "Ctrl-Z", color: "#00b4ff" },
  { id: "SWAP", label: "SW", desc: "SWAP", color: "#ffbe0b" },
];

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 25 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
});

export default function PlaygroundPage() {
  const [numQubits, setNumQubits] = useState(2);
  const [circuit, setCircuit] = useState<GateOp[]>([]);
  const [results, setResults] = useState<any>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedQubit, setSelectedQubit] = useState(0);
  const [selectedTarget, setSelectedTarget] = useState(1);
  const [backends, setBackends] = useState<any[]>([]);
  const [selectedBackend, setSelectedBackend] = useState("simulator");

  // Fetch backends on mount
  React.useEffect(() => {
    fetch(`${API_BASE}/ibm-backends`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setBackends(data.backends);
        }
      })
      .catch(err => console.error("Could not fetch backends:", err));
  }, []);

  const addGate = useCallback(
    (gateId: string, isMulti: boolean) => {
      const op: GateOp = isMulti
        ? { gate: gateId, qubits: [selectedQubit, selectedTarget] }
        : { gate: gateId, qubits: [selectedQubit] };
      setCircuit((prev) => [...prev, op]);
      setResults(null);
    },
    [selectedQubit, selectedTarget]
  );

  const removeGate = (idx: number) => {
    setCircuit((prev) => prev.filter((_, i) => i !== idx));
    setResults(null);
  };

  const clearCircuit = () => {
    setCircuit([]);
    setResults(null);
  };

  const runCircuit = async () => {
    if (circuit.length === 0) return;
    setRunning(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/simulate-custom`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          gates: circuit, 
          num_qubits: numQubits, 
          shots: 1024,
          backend_name: selectedBackend 
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setResults(data);
    } catch (err: any) {
      setError(err.message || "Cannot reach backend");
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Hero */}
      <motion.div {...fadeUp(0)} className="glass-panel p-8 border-glow-green relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-quantum-violet/5 rounded-full blur-[80px]" />
        <div className="relative z-10">
          <span className="chip mb-4">
            <span className="dot" style={{ background: "#9b5de5", boxShadow: "0 0 8px #9b5de5" }} />
            PLAYGROUND
          </span>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">
            Quantum <span className="text-quantum-violet">Circuit Builder</span>
          </h1>
          <p className="text-text-secondary text-lg max-w-2xl leading-relaxed">
            Drag gates onto qubit wires and build your own quantum circuits. 
            See the Bloch sphere update in <em>real time</em>.
          </p>
        </div>
      </motion.div>

      {/* Main Builder Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Gate Palette */}
        <motion.div {...fadeUp(0.1)} className="glass-panel p-5">
          <h2 className="font-mono text-xs text-text-dim uppercase tracking-widest mb-4">Gate Palette</h2>

          {/* Qubit selector */}
          <div className="mb-4">
            <label className="font-mono text-[10px] text-text-dim uppercase tracking-widest block mb-2">Qubits</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  onClick={() => { setNumQubits(n); clearCircuit(); }}
                  className={`w-10 h-10 rounded-lg font-mono text-sm font-bold border transition-all duration-300 ${
                    numQubits === n
                      ? "border-quantum-green/40 bg-quantum-green/10 text-quantum-green"
                      : "border-border-subtle text-text-dim hover:text-text-secondary"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Target qubit selectors */}
          <div className="flex gap-4 mb-4">
            <div>
              <label className="font-mono text-[10px] text-text-dim uppercase tracking-widest block mb-1">Target</label>
              <div className="flex gap-1">
                {Array.from({ length: numQubits }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedQubit(i)}
                    className={`w-8 h-8 rounded-md font-mono text-xs font-bold border transition-all ${
                      selectedQubit === i
                        ? "border-quantum-green/40 bg-quantum-green/10 text-quantum-green"
                        : "border-border-subtle text-text-dim"
                    }`}
                  >
                    Q{i}
                  </button>
                ))}
              </div>
            </div>
            {numQubits > 1 && (
              <div>
                <label className="font-mono text-[10px] text-text-dim uppercase tracking-widest block mb-1">Control</label>
                <div className="flex gap-1">
                  {Array.from({ length: numQubits }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedTarget(i)}
                      className={`w-8 h-8 rounded-md font-mono text-xs font-bold border transition-all ${
                        selectedTarget === i
                          ? "border-quantum-blue/40 bg-quantum-blue/10 text-quantum-blue"
                          : "border-border-subtle text-text-dim"
                      }`}
                    >
                      Q{i}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Single-qubit gates */}
          <p className="font-mono text-[10px] text-text-dim uppercase tracking-widest mb-2">Single Qubit</p>
          <div className="grid grid-cols-3 gap-2 mb-4">
            {SINGLE_GATES.map((g) => (
              <button
                key={g.id}
                onClick={() => addGate(g.id, false)}
                className="gate-chip group flex flex-col items-center gap-1 p-3 rounded-xl border border-border-subtle hover:border-opacity-40 transition-all duration-300 bg-surface-overlay hover:bg-surface-raised"
                style={{ "--gate-color": g.color } as React.CSSProperties}
                title={g.desc}
              >
                <span className="font-mono text-lg font-bold" style={{ color: g.color }}>
                  {g.label}
                </span>
                <span className="text-[9px] text-text-dim">{g.desc}</span>
              </button>
            ))}
          </div>

          {/* Multi-qubit gates */}
          {numQubits > 1 && (
            <>
              <p className="font-mono text-[10px] text-text-dim uppercase tracking-widest mb-2">Multi Qubit</p>
              <div className="grid grid-cols-3 gap-2">
                {MULTI_GATES.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => addGate(g.id, true)}
                    className="flex flex-col items-center gap-1 p-3 rounded-xl border border-border-subtle hover:border-opacity-40 transition-all duration-300 bg-surface-overlay hover:bg-surface-raised"
                    title={g.desc}
                  >
                    <span className="font-mono text-lg font-bold" style={{ color: g.color }}>
                      {g.label}
                    </span>
                    <span className="text-[9px] text-text-dim">{g.desc}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </motion.div>

        {/* Circuit Wires + Run */}
        <motion.div {...fadeUp(0.2)} className="lg:col-span-2 glass-panel p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <h2 className="font-mono text-xs text-text-dim uppercase tracking-widest">Circuit</h2>
            
            <div className="flex items-center gap-3 flex-grow lg:flex-none">
              <select 
                value={selectedBackend}
                onChange={(e) => setSelectedBackend(e.target.value)}
                className="bg-surface-raised border border-border-subtle rounded-lg px-2 py-1.5 text-[11px] font-mono text-text-primary focus:outline-none focus:border-quantum-violet/50 transition-all min-w-[140px]"
              >
                <option value="simulator">💻 Simulator</option>
                {backends.map(b => (
                  <option key={b.name} value={b.name}>⚛️ {b.name} ({b.qubits}Q)</option>
                ))}
              </select>

              <button
                onClick={clearCircuit}
                className="px-3 py-1.5 rounded-lg font-mono text-xs uppercase tracking-widest border border-border-subtle text-text-dim hover:text-quantum-pink hover:border-quantum-pink/30 transition-all"
              >
                Clear
              </button>
              
              <button
                onClick={runCircuit}
                disabled={running || circuit.length === 0}
                className="btn-quantum !py-1.5 !px-4 !text-xs min-w-[120px]"
              >
                {running ? (selectedBackend === "simulator" ? "Running..." : "Queued...") : (selectedBackend === "simulator" ? "▶ Execute" : "🚀 Run on IBM")}
              </button>
            </div>
          </div>

          {/* Qubit wire display */}
          <div className="flex flex-col gap-3 overflow-x-auto pb-2">
            {Array.from({ length: numQubits }, (_, qIdx) => (
              <div key={qIdx} className="flex items-center gap-2 min-h-[48px]">
                <span className="font-mono text-xs text-text-dim w-8 shrink-0">Q{qIdx}</span>
                <div className="flex-grow flex items-center gap-1 relative">
                  {/* Wire line */}
                  <div className="absolute inset-y-1/2 left-0 right-0 h-[2px] bg-border-subtle -translate-y-1/2" />
                  {/* Gates on this wire */}
                  {circuit.map((op, gIdx) => {
                    const isOnThisWire = op.qubits.includes(qIdx);
                    if (!isOnThisWire) return <div key={gIdx} className="w-10 shrink-0" />;

                    const gateInfo = [...SINGLE_GATES, ...MULTI_GATES].find(
                      (g) => g.id === op.gate
                    );
                    const isControl = op.qubits.length > 1 && op.qubits[0] === qIdx && op.qubits[1] !== qIdx;
                    const isTarget = op.qubits.length > 1 && op.qubits[1] === qIdx;

                    return (
                      <motion.button
                        key={gIdx}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-10 h-10 rounded-lg border shrink-0 font-mono text-xs font-bold flex items-center justify-center relative z-10 hover:opacity-70 transition-opacity"
                        style={{
                          borderColor: (gateInfo?.color || "#fff") + "40",
                          background: (gateInfo?.color || "#fff") + "15",
                          color: gateInfo?.color || "#fff",
                        }}
                        onClick={() => removeGate(gIdx)}
                        title="Click to remove"
                      >
                        {isControl ? "●" : isTarget ? "⊕" : op.gate}
                      </motion.button>
                    );
                  })}
                  {circuit.length === 0 && (
                    <span className="relative z-10 text-text-dim text-xs font-mono italic pl-2">
                      ← click gates to add
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-3 rounded-xl bg-quantum-pink/5 border border-quantum-pink/15 text-quantum-pink font-mono text-sm"
              >
                ✕ {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results */}
          <AnimatePresence>
            {results && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {/* Bloch Spheres */}
                <div className="flex flex-wrap gap-3 items-center justify-center">
                  {results.bloch_vectors?.map((vec: any, idx: number) => (
                    <BlochSphere3D
                      key={idx}
                      blochVector={vec}
                      color="#9b5de5"
                      label={`Q${idx}`}
                      size={180}
                    />
                  ))}
                </div>

                {/* Probabilities */}
                <div className="flex items-center justify-center">
                  <Plot
                    data={[
                      {
                        x: Object.keys(results.probabilities || {}),
                        y: Object.values(results.probabilities || {}) as number[],
                        type: "bar",
                        marker: { color: "#9b5de5", opacity: 0.85 },
                      },
                    ]}
                    layout={{
                      paper_bgcolor: "rgba(0,0,0,0)",
                      plot_bgcolor: "rgba(0,0,0,0)",
                      font: { color: "#7a7a8e", family: "Space Mono, monospace", size: 10 },
                      xaxis: { gridcolor: "rgba(255,255,255,0.04)" },
                      yaxis: { range: [0, 1], gridcolor: "rgba(255,255,255,0.04)" },
                      margin: { l: 40, r: 10, t: 10, b: 40 },
                      height: 200,
                      autosize: true,
                      bargap: 0.3,
                    }}
                    useResizeHandler
                    className="w-full"
                    config={{ displayModeBar: false }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
