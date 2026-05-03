import React from "react";
import XRBlochSphere from "@/components/visualizers/XRBlochSphere";

export default function XRBlochPage() {
  return (
    <div className="flex flex-col items-center min-h-[80vh] w-full max-w-6xl mx-auto p-4">
      <div className="text-center mb-6">
        <h1 className="text-4xl font-bold tracking-tight mb-2 text-glow text-amber-500">Immersive Quantum Space</h1>
        <p className="text-text-secondary max-w-2xl mx-auto">
          Step inside the math. Click "Enter VR" if using a headset, or "Enter AR" on a compatible smartphone to place the Bloch Sphere in your physical room. Use your controllers or hand tracking to apply gates directly in 3D space!
        </p>
      </div>
      
      <div className="w-full h-full flex-1 min-h-[600px]">
        <XRBlochSphere />
      </div>
    </div>
  );
}
