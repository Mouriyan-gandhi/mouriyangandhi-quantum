"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import NoiseModelSelector from '@/components/NoiseModelSelector';
import PerformanceReport from '@/components/PerformanceReport';
import { ArrowLeft, Beaker, FileSearch } from 'lucide-react';
import Link from 'next/link';
import ClientLayoutShell from '@/components/ClientLayoutShell';

const API_BASE = typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
  ? '' 
  : 'http://127.0.0.1:8000';

export default function AnalysisPage() {
  const [algorithms, setAlgorithms] = useState<any[]>([]);
  const [selectedAlgo, setSelectedAlgo] = useState("bell_state");
  const [noiseModel, setNoiseModel] = useState("depolarizing");
  const [noiseLevel, setNoiseLevel] = useState(0.05);
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/algorithms`)
      .then(res => res.json())
      .then(data => {
        if (data.algorithms) {
          setAlgorithms(data.algorithms);
        }
      })
      .catch(err => console.error("Could not fetch algorithms:", err));
  }, []);

  const generateReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/performance-report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          algorithm: selectedAlgo,
          noise_model: noiseModel,
          noise_level: noiseLevel,
          shots: 1024
        })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setReportData(data);
    } catch (err: any) {
      setError(err.message || "Failed to generate report.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ClientLayoutShell>
      <div className="min-h-screen bg-[#05050a] text-white p-6 relative overflow-hidden font-sans">
        {/* Background glow */}
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00ffaa]/20 blur-[120px] rounded-full pointer-events-none mix-blend-screen" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-600/20 blur-[150px] rounded-full pointer-events-none mix-blend-screen" />

        <div className="max-w-6xl mx-auto relative z-10">
          <header className="flex items-center justify-between mb-10">
            <Link href="/" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span className="font-mono text-sm uppercase tracking-widest">Return to Base</span>
            </Link>
            
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/10 rounded-lg border border-white/20 backdrop-blur-md">
                <FileSearch className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-wider">SYSTEM ANALYSIS</h1>
                <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">Decoherence & Measurement</p>
              </div>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 flex flex-col gap-6">
              {/* Algorithm Selection */}
              <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-gradient-to-br from-[#00ffaa] to-cyan-500 rounded-lg text-black">
                    <Beaker className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-bold">Target Circuit</h2>
                </div>
                
                <div className="flex flex-col gap-3">
                  {algorithms.map((algo) => (
                    <button
                      key={algo.id}
                      onClick={() => setSelectedAlgo(algo.id)}
                      className={`text-left p-4 rounded-xl border transition-all ${
                        selectedAlgo === algo.id
                          ? 'border-[#00ffaa]/50 bg-[#00ffaa]/10'
                          : 'border-white/5 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <h3 className="font-bold text-sm mb-1">{algo.name}</h3>
                      <p className="text-xs text-gray-400 font-mono leading-relaxed">{algo.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Noise Selection */}
              <NoiseModelSelector
                noiseModel={noiseModel}
                setNoiseModel={setNoiseModel}
                noiseLevel={noiseLevel}
                setNoiseLevel={setNoiseLevel}
              />

              <button
                onClick={generateReport}
                disabled={loading}
                className="w-full py-4 rounded-2xl bg-white text-black font-bold uppercase tracking-widest text-sm hover:scale-[1.02] active:scale-[0.98] transition-transform disabled:opacity-50 disabled:pointer-events-none relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-[#00ffaa] opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {loading ? (
                    <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> Analyzing System...</>
                  ) : "Generate Performance Report"}
                </span>
              </button>
              
              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm font-mono text-center">
                  {error}
                </div>
              )}
            </div>

            <div className="lg:col-span-8 flex flex-col justify-start">
              <AnimatePresence mode="wait">
                {reportData ? (
                  <motion.div
                    key="report"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.4 }}
                  >
                    <PerformanceReport reportData={reportData} />
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full min-h-[500px] flex flex-col items-center justify-center border border-dashed border-white/10 rounded-3xl bg-white/5"
                  >
                    <FileSearch className="w-16 h-16 text-white/10 mb-4" />
                    <p className="text-gray-500 font-mono text-sm max-w-sm text-center">
                      Configure your quantum circuit and decoherence parameters, then generate a report to analyze system performance.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </ClientLayoutShell>
  );
}
