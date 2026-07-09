"use client";

import React, { useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

/* ─── Translucent Sphere Shell ─── */
function TranslucentSphere() {
  const geo = useMemo(() => new THREE.SphereGeometry(0.99, 32, 32), []);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial
        color="#aaccff"
        transparent
        opacity={0.08}
        metalness={0.3}
        roughness={0.1}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

/* ─── Wireframe Sphere ─── */
function WireframeSphere() {
  const geo = useMemo(() => new THREE.SphereGeometry(1, 32, 16), []);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial wireframe color="#ffffff" transparent opacity={0.05} />
    </mesh>
  );
}

/* ─── Equator Circles ─── */
function EquatorCircle({ axis, color = "#ffffff", opacity = 0.1 }: { axis: "xy" | "xz" | "yz"; color?: string; opacity?: number }) {
  const positions = useMemo(() => {
    const pts = new Float32Array(65 * 3);
    for (let i = 0; i <= 64; i++) {
      const t = (i / 64) * Math.PI * 2;
      let x = 0, y = 0, z = 0;
      if (axis === "xy") { x = Math.cos(t); y = Math.sin(t); }
      if (axis === "xz") { x = Math.cos(t); z = Math.sin(t); }
      if (axis === "yz") { y = Math.cos(t); z = Math.sin(t); }
      pts[i * 3] = x;
      pts[i * 3 + 1] = y;
      pts[i * 3 + 2] = z;
    }
    return pts;
  }, [axis]);
  
  return (
    <line>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </line>
  );
}

/* ─── Axis Lines ─── */
function NativeLine({ points, color, opacity }: { points: [number, number, number][]; color: string; opacity: number }) {
  const positions = useMemo(() => {
    const pts = new Float32Array(points.length * 3);
    points.forEach((p, i) => {
      pts[i*3] = p[0];
      pts[i*3+1] = p[1];
      pts[i*3+2] = p[2];
    });
    return pts;
  }, [points]);
  return (
    <line>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </line>
  );
}

function AxisLines() {
  return (
    <>
      <NativeLine points={[[0, -1.3, 0], [0, 1.3, 0]]} color="#ffffff" opacity={0.15} />
      <NativeLine points={[[-1.3, 0, 0], [1.3, 0, 0]]} color="#ffffff" opacity={0.08} />
      <NativeLine points={[[0, 0, -1.3], [0, 0, 1.3]]} color="#ffffff" opacity={0.08} />
    </>
  );
}

/* ─── Axis Labels — native DOM overlay (avoids troika-three-text material.onBuild error) ─── */
function AxisLabelsOverlay({ size }: { size: number }) {
  // Positions are approximate 2D projections for a fixed camera at [1.8,1.4,1.8]
  // These give a consistent feel without any R3F Text component
  const scale = size / 240;
  const labels = [
    { text: "|0⟩",  top: "4%",   left: "46%" },
    { text: "|1⟩",  top: "90%",  left: "46%" },
    { text: "|+⟩",  top: "42%",  left: "86%" },
    { text: "|-⟩",  top: "42%",  left: "4%"  },
    { text: "|i⟩",  top: "58%",  left: "72%" },
    { text: "|-i⟩", top: "30%",  left: "18%" },
  ];
  return (
    <>
      {labels.map((l) => (
        <div
          key={l.text}
          className="absolute font-mono text-text-dim pointer-events-none select-none"
          style={{ top: l.top, left: l.left, fontSize: `${10 * scale}px`, transform: "translate(-50%,-50%)" }}
        >
          {l.text}
        </div>
      ))}
    </>
  );
}

/* ─── State Vector Arrow ─── */
function StateVector({ target, color = "#00ffaa" }: { target: [number, number, number]; color?: string }) {
  const arrowRef = useRef<THREE.Group>(null);
  const currentPos = useRef(new THREE.Vector3(0, 1, 0));
  const targetVec = useMemo(() => new THREE.Vector3(...target), [target]);

  useFrame(() => {
    currentPos.current.lerp(targetVec, 0.06);
    const pos = currentPos.current;
    if (!arrowRef.current) return;

    // Point the group toward the current position
    arrowRef.current.lookAt(pos);
    const len = pos.length();
    arrowRef.current.scale.set(1, 1, len);
  });

  return (
    <group>
      {/* Animated line from origin to state */}
      <AnimatedLine target={target} color={color} />
      {/* Glowing tip */}
      <AnimatedTip target={target} color={color} />
      {/* Ghost trail glow */}
      <AnimatedGlow target={target} color={color} />
    </group>
  );
}

function AnimatedLine({ target, color }: { target: [number, number, number]; color: string }) {
  const ref = useRef<any>(null);
  const currentPos = useRef(new THREE.Vector3(0, 1, 0));
  const targetVec = useMemo(() => new THREE.Vector3(...target), [target]);

  useFrame(() => {
    currentPos.current.lerp(targetVec, 0.06);
    if (ref.current) {
      const positions = ref.current.geometry.attributes.position;
      positions.setXYZ(1, currentPos.current.x, currentPos.current.y, currentPos.current.z);
      positions.needsUpdate = true;
    }
  });

  return (
    <line ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[new Float32Array([0, 0, 0, target[0], target[1], target[2]]), 3]}
          count={2}
        />
      </bufferGeometry>
      <lineBasicMaterial color={color} linewidth={3} transparent opacity={0.9} />
    </line>
  );
}

function AnimatedTip({ target, color }: { target: [number, number, number]; color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  const currentPos = useRef(new THREE.Vector3(0, 1, 0));
  const targetVec = useMemo(() => new THREE.Vector3(...target), [target]);

  useFrame(() => {
    currentPos.current.lerp(targetVec, 0.06);
    if (ref.current) {
      ref.current.position.copy(currentPos.current);
    }
  });

  return (
    <mesh ref={ref} position={target}>
      <sphereGeometry args={[0.08, 32, 32]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} roughness={0.2} />
    </mesh>
  );
}

function AnimatedGlow({ target, color }: { target: [number, number, number]; color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  const currentPos = useRef(new THREE.Vector3(0, 1, 0));
  const targetVec = useMemo(() => new THREE.Vector3(...target), [target]);

  useFrame(() => {
    currentPos.current.lerp(targetVec, 0.06);
    if (ref.current) {
      ref.current.position.copy(currentPos.current);
    }
  });

  return (
    <mesh ref={ref} position={target}>
      <sphereGeometry args={[0.16, 32, 32]} />
      <meshBasicMaterial color={color} transparent opacity={0.3} blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

/* ─── Main Component ─── */
interface BlochSphere3DProps {
  blochVector: { x: number; y: number; z: number };
  color?: string;
  label?: string;
  size?: number;
}

export default function BlochSphere3D({ blochVector, color = "#00ffaa", label = "Q0", size = 240 }: BlochSphere3DProps) {
  const [spatialRotation, setSpatialRotation] = useState({ x: 0, y: 0 });
  
  // Listen for hand data
  useEffect(() => {
    const handleHandData = (e: any) => {
      const results = e.detail;
      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const hand = results.multiHandLandmarks[0];
        // Use index finger tip (8) and wrist (0) to calculate orientation
        if (hand && hand[8]) {
          const x = (hand[8].x - 0.5) * 2;
          const y = (hand[8].y - 0.5) * 2;
          
          setSpatialRotation({
            x: y * Math.PI, // Map Y hand to X rotation
            y: x * Math.PI  // Map X hand to Y rotation
          });
        }
      }
    };

    window.addEventListener('spatial-hand-data', handleHandData);
    return () => window.removeEventListener('spatial-hand-data', handleHandData);
  }, []);

  // Map Bloch vector: Qiskit uses (x,y,z) where z is |0⟩-|1⟩ axis
  // Three.js Y-up: map z→y, y→z, x→x
  const target: [number, number, number] = [blochVector.x, blochVector.z, blochVector.y];

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        style={{ width: size, height: size }}
        className="rounded-2xl overflow-hidden border border-border-subtle bg-void/50 relative"
      >
        <Canvas
          camera={{ position: [1.8, 1.4, 1.8], fov: 40 }}
          gl={{ alpha: true, antialias: true }}
          style={{ background: "transparent" }}
        >
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={0.5} />
          <pointLight position={[-10, -10, -10]} intensity={0.2} />

          <group rotation={[spatialRotation.x, spatialRotation.y, 0]}>
            <TranslucentSphere />
            <WireframeSphere />
            <EquatorCircle axis="xz" color="#00ffaa" opacity={0.08} />
            <EquatorCircle axis="xy" color="#00b4ff" opacity={0.06} />
            <EquatorCircle axis="yz" color="#ff3c8e" opacity={0.06} />
            <AxisLines />
            <StateVector target={target} color={color} />
          </group>

          <OrbitControls
            enableZoom={true}
            enablePan={false}
            minDistance={2.5}
            maxDistance={6}
            autoRotate={!spatialRotation.x && !spatialRotation.y}
            autoRotateSpeed={0.5}
            dampingFactor={0.1}
          />
        </Canvas>
        
        {/* Axis Labels — DOM overlay avoids troika material error */}
        <AxisLabelsOverlay size={size} />

        {/* Spatial Indicator */}
        <div className="absolute top-2 right-2 pointer-events-none">
          <div className={`w-1.5 h-1.5 rounded-full bg-quantum-green animate-pulse opacity-0 transition-opacity ${spatialRotation.x ? 'opacity-100' : ''}`} />
        </div>
      </div>
      <span className="font-mono text-xs text-text-dim">{label}</span>
    </div>
  );
}
