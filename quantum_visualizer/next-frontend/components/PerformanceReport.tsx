"use client";

import React from 'react';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { Download, Activity, Cpu, Layers } from 'lucide-react';

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });

interface PerformanceReportProps {
  reportData: {
    success: boolean;
    metrics: {
      fidelity: number;
      depth: number;
      total_gates: number;
      multi_qubit_gates: number;
      noise_model: string;
      noise_level: number;
    };
    comparison: {
      state: string;
      ideal: number;
      noisy: number;
    }[];
  };
}

export default function PerformanceReport({ reportData }: PerformanceReportProps) {
  if (!reportData || !reportData.success) return null;

  const { metrics, comparison } = reportData;

  const handleDownload = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(reportData, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `quantum_performance_report_${metrics.noise_model}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const xLabels = comparison.map(c => `|${c.state}⟩`);
  const idealY = comparison.map(c => c.ideal);
  const noisyY = comparison.map(c => c.noisy);

  return (
    <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl relative">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-white/50 bg-clip-text text-transparent">System Performance Report</h2>
          <p className="text-sm text-gray-400 font-mono mt-1">Hellinger Fidelity & Decoherence Impact</p>
        </div>
        <button 
          onClick={handleDownload}
          className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-white font-mono text-xs uppercase tracking-widest transition-colors"
        >
          <Download className="w-4 h-4" />
          Export JSON
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="p-4 bg-white/5 rounded-2xl border border-white/10 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <Activity className="w-4 h-4 text-[#00ffaa]" />
            <span className="font-mono text-xs uppercase">Fidelity Score</span>
          </div>
          <div className="text-3xl font-bold text-white">
            {(metrics.fidelity * 100).toFixed(1)}<span className="text-lg text-gray-500">%</span>
          </div>
        </div>

        <div className="p-4 bg-white/5 rounded-2xl border border-white/10 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span className="font-mono text-xs uppercase">Circuit Depth</span>
          </div>
          <div className="text-3xl font-bold text-white">
            {metrics.depth}
          </div>
        </div>

        <div className="p-4 bg-white/5 rounded-2xl border border-white/10 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <Cpu className="w-4 h-4 text-purple-400" />
            <span className="font-mono text-xs uppercase">Total Gates</span>
          </div>
          <div className="text-3xl font-bold text-white">
            {metrics.total_gates}
          </div>
        </div>

        <div className="p-4 bg-white/5 rounded-2xl border border-white/10 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <svg className="w-4 h-4 text-pink-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            <span className="font-mono text-xs uppercase">Multi-Qubit Ops</span>
          </div>
          <div className="text-3xl font-bold text-white">
            {metrics.multi_qubit_gates}
          </div>
        </div>
      </div>

      <div className="w-full bg-black/50 rounded-2xl border border-white/5 p-4 overflow-hidden">
        <h3 className="font-mono text-sm text-gray-300 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#00ffaa]"></span> Ideal Measurement Process vs
          <span className="w-2 h-2 rounded-full bg-red-500 ml-2"></span> Noisy ({metrics.noise_model})
        </h3>
        <Plot
          data={[
            {
              x: xLabels,
              y: idealY,
              name: 'Ideal (Theoretical)',
              type: 'bar',
              marker: { color: 'rgba(0, 255, 170, 0.7)', line: { color: '#00ffaa', width: 1 } }
            },
            {
              x: xLabels,
              y: noisyY,
              name: 'Noisy (Simulated)',
              type: 'bar',
              marker: { color: 'rgba(239, 68, 68, 0.7)', line: { color: '#ef4444', width: 1 } }
            }
          ]}
          layout={{
            barmode: 'group',
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            font: { color: '#a1a1aa', family: 'Space Mono, monospace', size: 11 },
            xaxis: { title: { text: 'Measurement Outcome (Basis State)', font: { size: 10 } }, gridcolor: 'rgba(255,255,255,0.05)' },
            yaxis: { title: { text: 'Probability Density', font: { size: 10 } }, range: [0, 1], gridcolor: 'rgba(255,255,255,0.05)' },
            margin: { l: 50, r: 20, t: 10, b: 50 },
            height: 350,
            autosize: true,
            legend: { x: 0, y: 1.1, orientation: 'h' }
          }}
          useResizeHandler={true}
          className="w-full"
          config={{ displayModeBar: false }}
        />
      </div>
    </div>
  );
}
