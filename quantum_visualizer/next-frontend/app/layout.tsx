"use client";

import "./globals.css";
import Link from 'next/link';
import React, { useState } from 'react';
import GestureController from '@/components/GestureController';

function BackgroundEffects() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
      {/* Base gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(0,255,170,0.08),transparent)]" />
      
      {/* Floating orbs */}
      <div className="absolute w-[600px] h-[600px] rounded-full opacity-30 -top-40 -left-40 animate-float-blob"
           style={{ background: 'radial-gradient(circle, rgba(0,255,170,0.12), transparent 70%)' }} />
      <div className="absolute w-[500px] h-[500px] rounded-full opacity-25 -bottom-32 -right-32 animate-float-blob"
           style={{ background: 'radial-gradient(circle, rgba(0,180,255,0.12), transparent 70%)', animationDelay: '-8s' }} />
      <div className="absolute w-[350px] h-[350px] rounded-full opacity-20 top-1/3 left-1/2 animate-float-blob"
           style={{ background: 'radial-gradient(circle, rgba(255,60,142,0.1), transparent 70%)', animationDelay: '-16s' }} />
      
      {/* Grid overlay */}
      <div className="absolute inset-0 quantum-grid-bg opacity-50" />
    </div>
  );
}

function Navigation({ spatialMode, setSpatialMode }: { spatialMode: boolean, setSpatialMode: (v: boolean) => void }) {
  const [showExplore, setShowExplore] = useState(false);
  const simulations = [
    { href: '/simulations/bell-state', label: 'Bell State' },
    { href: '/simulations/teleportation', label: 'Teleportation' },
    { href: '/simulations/grover', label: "Grover's Search" },
    { href: '/simulations/qft', label: 'Quantum Fourier' },
  ];

  return (
    <nav className="w-full fixed top-0 z-50 border-b border-border-subtle bg-void/60 backdrop-blur-2xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-lg bg-quantum-green/10 border border-quantum-green/20 flex items-center justify-center group-hover:shadow-[0_0_20px_rgba(0,255,170,0.3)] transition-all">
            <span className="font-mono font-bold text-quantum-green text-sm">Q</span>
          </div>
          <span className="font-mono font-bold text-lg tracking-tight">Q-Sim</span>
        </Link>
        
        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-1">
            <Link href="/quest" className="px-4 py-2 text-xs font-mono uppercase tracking-widest text-text-dim hover:text-text-primary transition-colors">Quest</Link>
            <Link href="/playground" className="px-4 py-2 text-xs font-mono uppercase tracking-widest text-text-dim hover:text-text-primary transition-colors">Sandbox</Link>
            <Link href="/challenges" className="px-4 py-2 text-xs font-mono uppercase tracking-widest text-text-dim hover:text-text-primary transition-colors">Challenges</Link>
            
            <div className="relative">
              <button 
                onMouseEnter={() => setShowExplore(true)}
                className="px-4 py-2 text-xs font-mono uppercase tracking-widest text-text-dim hover:text-text-primary flex items-center gap-2"
              >
                Explore <span className="text-[8px] opacity-50">▼</span>
              </button>
              
              {showExplore && (
                <div 
                  onMouseLeave={() => setShowExplore(false)}
                  className="absolute top-full left-0 w-48 bg-surface-overlay border border-border-subtle rounded-xl p-2 shadow-2xl animate-in fade-in slide-in-from-top-2"
                >
                  {simulations.map(s => (
                    <Link key={s.href} href={s.href} className="block px-4 py-2 text-xs font-mono text-text-dim hover:text-quantum-green hover:bg-white/5 rounded-lg transition-all">
                      {s.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div className="h-4 w-[1px] bg-border-subtle" />
          
          <button
            onClick={() => setSpatialMode(!spatialMode)}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-full border font-mono text-[9px] uppercase tracking-[0.2em] transition-all duration-500 ${
              spatialMode 
                ? 'border-quantum-green bg-quantum-green/10 text-quantum-green shadow-[0_0_20px_rgba(0,255,170,0.2)]' 
                : 'border-border-subtle bg-transparent text-text-dim hover:border-text-dim/50'
            }`}
          >
            {spatialMode ? '● Spatial Active' : '○ Spatial Mode'}
          </button>
        </div>
      </div>
    </nav>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [spatialMode, setSpatialMode] = useState(false);

  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap" rel="stylesheet" />
        
        {/* MediaPipe AI Scripts */}
        <script src="https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js" crossOrigin="anonymous"></script>
        <script src="https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js" crossOrigin="anonymous"></script>
        
        <title>QuantumQuest | Master the Quantum Realm</title>
      </head>
      <body className="grain-overlay antialiased min-h-screen flex flex-col pt-[72px]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        <BackgroundEffects />
        <Navigation spatialMode={spatialMode} setSpatialMode={setSpatialMode} />
        <main className="flex-grow w-full max-w-7xl mx-auto px-6 py-10">
          {children}
        </main>
        
        {spatialMode && (
          <GestureController onHandData={(data) => {
            window.dispatchEvent(new CustomEvent('spatial-hand-data', { detail: data }));
          }} />
        )}
        
        <footer className="w-full border-t border-border-subtle py-6 px-6">
          <div className="max-w-7xl mx-auto flex justify-between items-center text-text-dim text-xs font-mono">
            <span>Built with Qiskit + Next.js</span>
            <span>QuantumQuest v3.1 [Spatial Edition]</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
