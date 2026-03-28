"use client";

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';

const Plot = dynamic(() => import('react-plotly.js'), { 
  ssr: false, 
  loading: () => (
    <div className="h-64 flex items-center justify-center text-text-dim font-mono text-sm">
      Loading Plotly...
    </div>
  )
});

const API_BASE = "http://127.0.0.1:8000";

const generateCircle = (axis: string) => {
  const pts = 60;
  const x: number[] = [], y: number[] = [], z: number[] = [];
  for (let i = 0; i <= pts; i++) {
    const theta = (i / pts) * 2 * Math.PI;
    if (axis === 'z') { x.push(Math.cos(theta)); y.push(Math.sin(theta)); z.push(0); }
    if (axis === 'y') { x.push(Math.cos(theta)); z.push(Math.sin(theta)); y.push(0); }
    if (axis === 'x') { y.push(Math.cos(theta)); z.push(Math.sin(theta)); x.push(0); }
  }
  return { x, y, z };
};

interface SimProps {
  algorithmId: string;
  accentColor?: string;
}

export default function QuantumSimulator({ algorithmId, accentColor = '#00ffaa' }: SimProps) {
  const [shots, setShots] = useState(1024);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const runSimulation = async () => {
    setRunning(true);
    setError(null);
    setResults(null);
    try {
      const res = await fetch(`${API_BASE}/simulate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ algorithm: algorithmId, shots })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setResults(data);
    } catch (err: any) {
      setError(err.message || "Cannot reach backend at :8000");
    } finally {
      setRunning(false);
    }
  };

  const renderProbabilityChart = () => {
    if (!results) return null;
    const probs = results.probabilities;
    const states = Object.keys(probs);
    const values = Object.values(probs) as number[];

    return (
      <Plot
        data={[{
          x: states,
          y: values,
          type: 'bar',
          marker: {
            color: accentColor,
            opacity: 0.85,
            line: { color: 'rgba(255,255,255,0.1)', width: 1 }
          }
        }]}
        layout={{
          paper_bgcolor: 'rgba(0,0,0,0)',
          plot_bgcolor: 'rgba(0,0,0,0)',
          font: { color: '#7a7a8e', family: 'Space Mono, monospace', size: 11 },
          xaxis: { title: { text: 'BASIS STATE', font: { size: 10 } }, gridcolor: 'rgba(255,255,255,0.04)' },
          yaxis: { title: { text: 'PROBABILITY', font: { size: 10 } }, range: [0, 1], gridcolor: 'rgba(255,255,255,0.04)' },
          margin: { l: 50, r: 20, t: 10, b: 50 },
          height: 280,
          autosize: true,
          bargap: 0.3,
        }}
        useResizeHandler={true}
        className="w-full"
        config={{ displayModeBar: false }}
      />
    );
  };

  const renderBlochSpheres = () => {
    if (!results) return null;

    return results.bloch_vectors.map((vec: any, idx: number) => {
      const eqZ = generateCircle('z');
      const eqY = generateCircle('y');
      const eqX = generateCircle('x');
      const wireColor = 'rgba(255,255,255,0.06)';

      const traces: any = [
        { x: eqZ.x, y: eqZ.y, z: eqZ.z, type: 'scatter3d', mode: 'lines', line: { color: wireColor, width: 1.5 }, hoverinfo: 'none', showlegend: false },
        { x: eqY.x, y: eqY.y, z: eqY.z, type: 'scatter3d', mode: 'lines', line: { color: wireColor, width: 1.5 }, hoverinfo: 'none', showlegend: false },
        { x: eqX.x, y: eqX.y, z: eqX.z, type: 'scatter3d', mode: 'lines', line: { color: wireColor, width: 1.5 }, hoverinfo: 'none', showlegend: false },
        // Axes
        { x: [0, 0], y: [0, 0], z: [-1.2, 1.2], type: 'scatter3d', mode: 'lines', line: { color: 'rgba(255,255,255,0.15)', width: 1 }, hoverinfo: 'none', showlegend: false },
        { x: [-1.2, 1.2], y: [0, 0], z: [0, 0], type: 'scatter3d', mode: 'lines', line: { color: 'rgba(255,255,255,0.08)', width: 1 }, hoverinfo: 'none', showlegend: false },
        { x: [0, 0], y: [-1.2, 1.2], z: [0, 0], type: 'scatter3d', mode: 'lines', line: { color: 'rgba(255,255,255,0.08)', width: 1 }, hoverinfo: 'none', showlegend: false },
        // Axis labels
        { x: [0], y: [0], z: [1.35], type: 'scatter3d', mode: 'text', text: ['|0⟩'], textfont: { color: '#7a7a8e', size: 10, family: 'Space Mono' }, hoverinfo: 'none', showlegend: false },
        { x: [0], y: [0], z: [-1.35], type: 'scatter3d', mode: 'text', text: ['|1⟩'], textfont: { color: '#7a7a8e', size: 10, family: 'Space Mono' }, hoverinfo: 'none', showlegend: false },
        // State vector
        {
          x: [0, vec.x], y: [0, vec.y], z: [0, vec.z],
          type: 'scatter3d', mode: 'lines+markers',
          line: { color: accentColor, width: 6 },
          marker: { size: [0, 7], color: accentColor, symbol: 'circle' },
          name: `|ψ⟩`,
          hovertemplate: `<b>Qubit ${idx}</b><br>X: ${vec.x}<br>Y: ${vec.y}<br>Z: ${vec.z}<extra></extra>`,
          showlegend: false,
        }
      ];

      return (
        <motion.div 
          key={idx}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: idx * 0.15, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center gap-2"
        >
          <Plot
            data={traces}
            layout={{
              paper_bgcolor: 'rgba(0,0,0,0)',
              plot_bgcolor: 'rgba(0,0,0,0)',
              scene: {
                xaxis: { visible: false, range: [-1.5, 1.5] },
                yaxis: { visible: false, range: [-1.5, 1.5] },
                zaxis: { visible: false, range: [-1.5, 1.5] },
                camera: { eye: { x: 1.4, y: 1.4, z: 1.1 } },
                bgcolor: 'rgba(0,0,0,0)',
              },
              margin: { l: 0, r: 0, b: 0, t: 0 },
              showlegend: false,
              height: 210, width: 210,
            }}
            config={{ displayModeBar: false }}
          />
          <span className="font-mono text-xs text-text-dim">Q{idx}</span>
        </motion.div>
      );
    });
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Controls */}
      <div className="glass-panel p-5 flex flex-col sm:flex-row items-center gap-5">
        <div className="flex-grow w-full sm:w-auto">
          <div className="flex items-center justify-between mb-2">
            <label className="font-mono text-xs text-text-dim uppercase tracking-widest">Shots</label>
            <span className="font-mono text-sm text-text-primary">{shots.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min="1" max="8192" value={shots}
            onChange={(e) => setShots(Number(e.target.value))}
            className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-surface-raised accent-quantum-green"
          />
        </div>
        <button onClick={runSimulation} disabled={running} className="btn-quantum whitespace-nowrap flex items-center gap-2">
          {running ? (
            <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Simulating...</>
          ) : (
            <>▶ Run Simulation</>
          )}
        </button>
      </div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-4 rounded-xl bg-quantum-pink/5 border border-quantum-pink/15 text-quantum-pink font-mono text-sm"
          >
            ✕ {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 w-full">
        <div className="glass-panel p-5 flex flex-col">
          <h3 className="font-mono text-xs text-text-dim uppercase tracking-widest mb-5">Bloch Sphere State Vectors</h3>
          <div className="flex flex-wrap gap-4 items-center justify-center min-h-[230px]">
            {!results && !running && (
              <p className="text-text-dim text-sm font-mono italic">Awaiting simulation...</p>
            )}
            {running && (
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 rounded-full border-2 border-quantum-green/30 border-t-quantum-green animate-spin" />
                <span className="text-text-dim text-xs font-mono">Computing statevectors</span>
              </div>
            )}
            {renderBlochSpheres()}
          </div>
        </div>

        <div className="glass-panel p-5 flex flex-col">
          <h3 className="font-mono text-xs text-text-dim uppercase tracking-widest mb-5">Measurement Probabilities</h3>
          <div className="flex-grow min-h-[230px] flex items-center justify-center">
            {!results && !running && (
              <p className="text-text-dim text-sm font-mono italic">Awaiting simulation...</p>
            )}
            {running && (
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 rounded-full border-2 border-quantum-green/30 border-t-quantum-green animate-spin" />
                <span className="text-text-dim text-xs font-mono">Running QASM simulator</span>
              </div>
            )}
            {renderProbabilityChart()}
          </div>
        </div>
      </div>
    </div>
  );
}
