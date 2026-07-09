"use client";

import React from 'react';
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
  const [shots, setShots] = React.useState(1024);
  const [running, setRunning] = React.useState(false);
  const [results, setResults] = React.useState<any>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [stepMode, setStepMode] = React.useState(false);
  const [steps, setSteps] = React.useState<any[]>([]);
  const [currentStep, setCurrentStep] = React.useState(0);
  const [backends, setBackends] = React.useState<any[]>([]);
  const [selectedBackend, setSelectedBackend] = React.useState("simulator");
  const [lastGesture, setLastGesture] = React.useState<string | null>(null);
  const [showSettings, setShowSettings] = React.useState(false);

  // Listen for hand gestures
  React.useEffect(() => {
    let gestureTimeout: NodeJS.Timeout;
    const handleHandData = (e: any) => {
      const results = e.detail;
      if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) return;
      
      const landmarks = results.multiHandLandmarks[0];
      const thumbTip = landmarks[4];
      const indexTip = landmarks[8];
      const distance = Math.sqrt(Math.pow(thumbTip.x - indexTip.x, 2) + Math.pow(thumbTip.y - indexTip.y, 2));

      // Pinch -> Reset (but only if we're not already running)
      if (distance < 0.05 && !running) {
        setLastGesture("PINCH: RESETTING");
        setResults(null);
        setSteps([]);
        clearTimeout(gestureTimeout);
        gestureTimeout = setTimeout(() => setLastGesture(null), 2000);
      }

      // Peace -> Hadamard
      const middleTip = landmarks[12];
      const isIndexUp = indexTip.y < landmarks[6].y;
      const isMiddleUp = middleTip.y < landmarks[10].y;
      const isRingDown = landmarks[16].y > landmarks[14].y;
      
      if (isIndexUp && isMiddleUp && isRingDown && !running && algorithmId !== "bell_state") {
        setLastGesture("PEACE: APPLYING H");
        runSimulation(); // Trigger a new simulation run
        clearTimeout(gestureTimeout);
        gestureTimeout = setTimeout(() => setLastGesture(null), 2000);
      }
    };

    window.addEventListener('spatial-hand-data', handleHandData);
    return () => window.removeEventListener('spatial-hand-data', handleHandData);
  }, [running, algorithmId]);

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
          body: JSON.stringify({ algorithm: algorithmId, shots, backend_name: selectedBackend })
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
          body: JSON.stringify({ algorithm: algorithmId, shots, backend_name: selectedBackend })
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
    <div className="flex flex-col gap-6 w-full relative">
      {/* Gesture HUD */}
      <AnimatePresence>
        {lastGesture && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-12 z-[110]"
          >
            <div className="bg-quantum-green/10 border border-quantum-green/30 backdrop-blur-md px-4 py-2 rounded-full">
              <span className="font-mono text-[10px] font-bold text-quantum-green uppercase tracking-widest">
                {lastGesture}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary Action Bar */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={() => setShowSettings(!showSettings)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl border font-mono text-[10px] uppercase tracking-widest transition-all ${
            showSettings ? 'border-quantum-blue/40 bg-quantum-blue/5 text-quantum-blue' : 'border-border-subtle bg-transparent text-text-dim hover:text-text-primary'
          }`}
        >
          {showSettings ? '✕ Close Settings' : '⚙ Advanced Settings'}
        </button>

        <button 
          onClick={runSimulation} 
          disabled={running} 
          className="btn-quantum !py-3 !px-8 !text-sm flex items-center gap-3 min-w-[200px] justify-center"
        >
          {running ? (
            <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>{selectedBackend !== "simulator" ? "In Queue..." : "Simulating..."}</>
          ) : (
            <>{selectedBackend !== "simulator" ? "🚀 Run on Hardware" : "▶ Execute Simulation"}</>
          )}
        </button>
      </div>

      {/* Advanced Settings Panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="glass-panel p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Shots */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="font-mono text-[10px] text-text-dim uppercase tracking-widest">Simulation Shots</label>
                  <span className="font-mono text-xs text-text-primary">{shots}</span>
                </div>
                <input
                  type="range"
                  min="1" max="8192" value={shots}
                  onChange={(e) => setShots(Number(e.target.value))}
                  className="w-full h-1 bg-surface-raised rounded-full appearance-none cursor-pointer accent-quantum-green"
                />
              </div>

              {/* Backend */}
              <div>
                <label className="font-mono text-[10px] text-text-dim uppercase tracking-widest block mb-3">Compute Target</label>
                <select 
                  value={selectedBackend}
                  onChange={(e) => setSelectedBackend(e.target.value)}
                  className="w-full bg-surface-raised border border-border-subtle rounded-lg px-3 py-2 text-xs font-mono text-text-primary outline-none focus:border-quantum-green/40"
                >
                  <option value="simulator">💻 Local Simulator</option>
                  {backends.map(b => (
                    <option key={b.name} value={b.name}>⚛️ {b.name} ({b.qubits}Q)</option>
                  ))}
                </select>
              </div>

              {/* Step Mode */}
              <div className="flex flex-col justify-end">
                <button
                  onClick={() => setStepMode(!stepMode)}
                  className={`w-full py-2.5 rounded-lg font-mono text-[10px] uppercase tracking-widest border transition-all ${
                    stepMode ? 'border-quantum-blue/40 bg-quantum-blue/10 text-quantum-blue' : 'border-border-subtle text-text-dim'
                  }`}
                >
                  {stepMode ? '⚡ Step Mode Enabled' : '○ Enable Step Mode'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
