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

const BlochSphere3D = dynamic(() => import('./BlochSphere3D'), { 
  ssr: false,
  loading: () => (
    <div className="w-[240px] h-[240px] flex items-center justify-center text-text-dim font-mono text-sm border border-border-subtle rounded-2xl">
      Loading 3D...
    </div>
  )
});

const API_BASE = typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
  ? '' // For production, you'd set your API URL
  : 'http://127.0.0.1:8000';

interface SimProps {
  algorithmId: string;
  accentColor?: string;
}

export default function QuantumSimulator({ algorithmId, accentColor = '#00ffaa' }: SimProps) {
  const [shots, setShots] = useState(1024);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [stepMode, setStepMode] = useState(false);
  const [steps, setSteps] = useState<any[]>([]);
  const [currentStep, setCurrentStep] = useState(0);

  const runSimulation = async () => {
    setRunning(true);
    setError(null);
    setResults(null);
    setSteps([]);
    try {
      if (stepMode) {
        const res = await fetch(`${API_BASE}/simulate-steps`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ algorithm: algorithmId, shots })
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error);
        setSteps(data.steps);
        setResults(data.steps[data.steps.length - 1]);
        setCurrentStep(data.steps.length - 1);
      } else {
        const res = await fetch(`${API_BASE}/simulate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ algorithm: algorithmId, shots })
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error);
        setResults(data);
      }
    } catch (err: any) {
      setError(err.message || "Cannot reach backend at :8000");
    } finally {
      setRunning(false);
    }
  };

  const handleStepChange = (newStep: number) => {
    if (newStep >= 0 && newStep < steps.length) {
      setCurrentStep(newStep);
      setResults(steps[newStep]);
    }
  };

  const renderProbabilityChart = () => {
    if (!results?.probabilities) return null;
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
    if (!results?.bloch_vectors) return null;
    return results.bloch_vectors.map((vec: any, idx: number) => (
      <motion.div 
        key={idx}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: idx * 0.15, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <BlochSphere3D
          blochVector={vec}
          color={accentColor}
          label={`Q${idx}`}
          size={220}
        />
      </motion.div>
    ));
  };

  const activeStepData = stepMode && steps.length > 0 ? steps[currentStep] : null;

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
        
        {/* Step mode toggle */}
        <button
          onClick={() => setStepMode(!stepMode)}
          className={`px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-widest border transition-all duration-300 whitespace-nowrap ${
            stepMode 
              ? 'border-quantum-blue/40 bg-quantum-blue/10 text-quantum-blue' 
              : 'border-border-subtle bg-transparent text-text-dim hover:text-text-secondary'
          }`}
        >
          {stepMode ? '⚡ Step Mode' : '○ Step Mode'}
        </button>

        <button onClick={runSimulation} disabled={running} className="btn-quantum whitespace-nowrap flex items-center gap-2">
          {running ? (
            <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Simulating...</>
          ) : (
            <>▶ Run Simulation</>
          )}
        </button>
      </div>

      {/* Step-Through Controls */}
      <AnimatePresence>
        {stepMode && steps.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-panel p-4"
          >
            <div className="flex items-center gap-4">
              <button onClick={() => handleStepChange(0)} className="text-text-dim hover:text-text-primary transition-colors font-mono text-lg">⏮</button>
              <button onClick={() => handleStepChange(currentStep - 1)} className="text-text-dim hover:text-text-primary transition-colors font-mono text-lg">⏪</button>
              <div className="flex-grow">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs text-text-dim uppercase tracking-widest">
                    Step {currentStep + 1} / {steps.length}
                  </span>
                  {activeStepData?.gate_name && (
                    <span className="chip" style={{ borderColor: accentColor + '40', color: accentColor }}>
                      {activeStepData.gate_name}
                      {activeStepData.gate_qubits && ` → Q${activeStepData.gate_qubits.join(',Q')}`}
                    </span>
                  )}
                </div>
                <div className="w-full bg-surface-raised rounded-full h-1.5">
                  <div 
                    className="h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${((currentStep + 1) / steps.length) * 100}%`, background: accentColor }}
                  />
                </div>
              </div>
              <button onClick={() => handleStepChange(currentStep + 1)} className="text-text-dim hover:text-text-primary transition-colors font-mono text-lg">⏩</button>
              <button onClick={() => handleStepChange(steps.length - 1)} className="text-text-dim hover:text-text-primary transition-colors font-mono text-lg">⏭</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
          <h3 className="font-mono text-xs text-text-dim uppercase tracking-widest mb-5">
            3D Bloch Sphere {stepMode && steps.length > 0 ? `· Step ${currentStep + 1}` : ''}
          </h3>
          <div className="flex flex-wrap gap-4 items-center justify-center min-h-[260px]">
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
          <div className="flex-grow min-h-[260px] flex items-center justify-center">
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
