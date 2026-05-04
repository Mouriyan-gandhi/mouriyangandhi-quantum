"use client";

import React, { useState } from "react";
import XRBlochSphere from "@/components/visualizers/XRBlochSphere";

export default function XRBlochPage() {
  const [showTutorial, setShowTutorial] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div className="flex flex-col items-center min-h-[80vh] w-full max-w-6xl mx-auto p-4">
      <div className="text-center mb-6">
        <h1 className="text-4xl font-bold tracking-tight mb-2 text-glow text-amber-500">
          Immersive Quantum Space
          <span className="tooltip" title="Experience quantum mechanics in augmented and virtual reality">ℹ️</span>
        </h1>
        <p className="text-text-secondary max-w-2xl mx-auto">
          Step inside the math. Click "Enter <span className="tooltip" title="Virtual Reality: Fully immersive 3D environment">VR</span>" if using a headset, or "Enter <span className="tooltip" title="Augmented Reality: Overlay digital objects on the real world">AR</span>" on a compatible smartphone to place the <span className="tooltip" title="A 3D sphere representing quantum qubit states">Bloch Sphere</span> in your physical room. Use your controllers or hand tracking to apply <span className="tooltip" title="Quantum operations that transform qubit states">gates</span> directly in 3D space!
        </p>
      </div>
      
      <div className="w-full mb-6">
        <div className="bg-card rounded-lg p-4 border border-border-subtle">
          <h2 className="text-xl font-semibold mb-2">Understanding the Bloch Sphere</h2>
          <p className="text-text-secondary mb-3">
            The Bloch Sphere is a geometric representation of quantum states. Each point on the sphere represents a possible qubit state.
          </p>
          <button 
            onClick={() => toggleSection('bloch-basics')}
            className="text-quantum-violet hover:text-quantum-violet/80 font-medium"
          >
            {expandedSection === 'bloch-basics' ? 'Hide Details' : 'Learn More'}
          </button>
          {expandedSection === 'bloch-basics' && (
            <div className="mt-3 p-3 bg-background-secondary rounded border-l-4 border-quantum-violet">
              <p className="text-sm text-text-secondary">
                • The north pole (|0⟩) represents the classical 0 state<br/>
                • The south pole (|1⟩) represents the classical 1 state<br/>
                • Points on the equator represent superposition states<br/>
                • The X, Y, Z gates rotate the state vector around different axes
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="w-full h-full flex-1 min-h-[600px] relative">
        <XRBlochSphere />
        
        {showTutorial && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-card p-6 rounded-lg max-w-md">
              <h3 className="text-lg font-bold mb-4">XR Tutorial</h3>
              <div className="space-y-3 text-sm">
                <p>1. Click "Enter AR" or "Enter VR" above</p>
                <p>2. Allow camera/microphone permissions</p>
                <p>3. Point at a surface (AR) or put on headset (VR)</p>
                <p>4. Use gestures/controllers to rotate the sphere</p>
                <p>5. Apply gates by selecting them from the menu</p>
              </div>
              <button 
                onClick={() => setShowTutorial(false)}
                className="mt-4 px-4 py-2 bg-quantum-violet text-white rounded"
              >
                Got it!
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 flex gap-4">
        <button 
          onClick={() => setShowTutorial(true)}
          className="px-4 py-2 bg-quantum-violet text-white rounded hover:bg-quantum-violet/80"
        >
          📚 Show Tutorial
        </button>
        <button 
          onClick={() => window.open('/glossary', '_blank')}
          className="px-4 py-2 border border-quantum-violet text-quantum-violet rounded hover:bg-quantum-violet/10"
        >
          📖 Quantum Glossary
        </button>
      </div>
    </div>
  );
}
