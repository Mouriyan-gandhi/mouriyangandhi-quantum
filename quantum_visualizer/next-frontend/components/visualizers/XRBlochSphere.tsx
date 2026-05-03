"use client";

import React, { useRef, useMemo, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { XR, createXRStore } from "@react-three/xr";
import * as THREE from "three";

/* ─── Quantum Math ─── */
type Complex = { re: number; im: number };
const mul = (c1: Complex, c2: Complex): Complex => ({ re: c1.re * c2.re - c1.im * c2.im, im: c1.re * c2.im + c1.im * c2.re });
const add = (c1: Complex, c2: Complex): Complex => ({ re: c1.re + c2.re, im: c1.im + c2.im });

const GATES: Record<string, [[Complex, Complex], [Complex, Complex]]> = {
  H: [
    [{ re: 1 / Math.SQRT2, im: 0 }, { re: 1 / Math.SQRT2, im: 0 }],
    [{ re: 1 / Math.SQRT2, im: 0 }, { re: -1 / Math.SQRT2, im: 0 }],
  ],
  X: [
    [{ re: 0, im: 0 }, { re: 1, im: 0 }],
    [{ re: 1, im: 0 }, { re: 0, im: 0 }],
  ],
  Z: [
    [{ re: 1, im: 0 }, { re: 0, im: 0 }],
    [{ re: 0, im: 0 }, { re: -1, im: 0 }],
  ],
  T: [
    [{ re: 1, im: 0 }, { re: 0, im: 0 }],
    [{ re: 0, im: 0 }, { re: 1 / Math.SQRT2, im: 1 / Math.SQRT2 }],
  ],
};

function applyGate(a: Complex, b: Complex, gateName: string) {
  const m = GATES[gateName];
  if (!m) return { a, b };
  const newA = add(mul(m[0][0], a), mul(m[0][1], b));
  const newB = add(mul(m[1][0], a), mul(m[1][1], b));
  const norm = Math.sqrt(newA.re**2 + newA.im**2 + newB.re**2 + newB.im**2);
  return { a: {re: newA.re/norm, im: newA.im/norm}, b: {re: newB.re/norm, im: newB.im/norm} };
}

function stateToBloch(a: Complex, b: Complex) {
  const bStar = { re: b.re, im: -b.im };
  const a_bStar = mul(a, bStar);
  const x = 2 * a_bStar.re;
  const y = 2 * a_bStar.im;
  const z = (a.re*a.re + a.im*a.im) - (b.re*b.re + b.im*b.im);
  return { x, y, z };
}

/* ─── Visual Components ─── */
function TranslucentSphere() {
  const geo = useMemo(() => new THREE.SphereGeometry(0.99, 32, 32), []);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#aaccff" transparent opacity={0.08} metalness={0.3} roughness={0.1} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
}

function WireframeSphere() {
  const geo = useMemo(() => new THREE.SphereGeometry(1, 32, 16), []);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial wireframe color="#ffffff" transparent opacity={0.05} />
    </mesh>
  );
}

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

function AnimatedState({ target, color }: { target: [number, number, number]; color: string }) {
  const lineRef = useRef<any>(null);
  const tipRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const currentPos = useRef(new THREE.Vector3(0, 1, 0));
  const targetVec = useMemo(() => new THREE.Vector3(...target), [target]);

  useFrame(() => {
    currentPos.current.lerp(targetVec, 0.06);
    if (lineRef.current) {
      const positions = lineRef.current.geometry.attributes.position;
      positions.setXYZ(1, currentPos.current.x, currentPos.current.y, currentPos.current.z);
      positions.needsUpdate = true;
    }
    if (tipRef.current) tipRef.current.position.copy(currentPos.current);
    if (glowRef.current) glowRef.current.position.copy(currentPos.current);
  });

  return (
    <group>
      <line ref={lineRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array([0, 0, 0, target[0], target[1], target[2]]), 3]} count={2} />
        </bufferGeometry>
        <lineBasicMaterial color={color} linewidth={3} transparent opacity={0.9} />
      </line>
      <mesh ref={tipRef}>
        <sphereGeometry args={[0.08, 32, 32]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} roughness={0.2} />
      </mesh>
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.16, 32, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.3} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

/* ─── XR Scene ─── */
const store = createXRStore();

export default function XRBlochSphere() {
  const [a, setA] = useState<Complex>({ re: 1, im: 0 });
  const [b, setB] = useState<Complex>({ re: 0, im: 0 });
  
  // Interactive dragging rotation for the sphere group
  const groupRef = useRef<THREE.Group>(null);
  const [isDragging, setIsDragging] = useState(false);
  const prevPoint = useRef<THREE.Vector3>(new THREE.Vector3());

  const bloch = stateToBloch(a, b);
  const target: [number, number, number] = [bloch.x, bloch.z, bloch.y]; // map for Three.js Y-up

  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    setIsDragging(true);
    prevPoint.current.copy(e.point);
    (e.target as Element)?.setPointerCapture?.(e.pointerId); // desktop fallback
  };

  const handlePointerUp = (e: any) => {
    setIsDragging(false);
    (e.target as Element)?.releasePointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: any) => {
    if (isDragging && groupRef.current) {
      const deltaX = e.point.x - prevPoint.current.x;
      const deltaY = e.point.y - prevPoint.current.y;
      groupRef.current.rotation.y += deltaX * 5;
      groupRef.current.rotation.x += deltaY * 5;
      prevPoint.current.copy(e.point);
    }
  };

  const handleGate = (gate: string) => {
    const res = applyGate(a, b, gate);
    setA(res.a);
    setB(res.b);
  };

  const GateButton = ({ position, label, onClick }: any) => {
    const [hovered, setHovered] = useState(false);
    return (
      <group position={position} onClick={onClick} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
        <mesh>
          <boxGeometry args={[0.3, 0.15, 0.05]} />
          <meshStandardMaterial color={hovered ? "#00ffaa" : "#222222"} emissive={hovered ? "#00ffaa" : "#000000"} emissiveIntensity={0.5} />
        </mesh>
        <Text position={[0, 0, 0.03]} fontSize={0.08} color={hovered ? "#000000" : "#ffffff"} anchorX="center" anchorY="middle">
          {label}
        </Text>
      </group>
    );
  };

  return (
    <div className="w-full h-full flex flex-col items-center">
      <div className="flex gap-4 p-4 z-10">
        <button className="px-6 py-3 rounded-xl border border-border-subtle bg-surface hover:bg-surface-hover font-mono font-bold" onClick={() => store.enterAR()}>
          Enter AR
        </button>
        <button className="px-6 py-3 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 font-mono font-bold" onClick={() => store.enterVR()}>
          Enter VR
        </button>
      </div>

      <div className="w-full h-[600px] bg-void rounded-2xl overflow-hidden border border-border-subtle">
        <Canvas camera={{ position: [0, 1.5, 3] }}>
          <XR store={store}>
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={0.5} />
            <pointLight position={[-10, -10, -10]} intensity={0.2} />

            {/* Floating UI Panel */}
            <group position={[1.5, 1, -1]} rotation={[0, -0.5, 0]}>
              <Text position={[0, 0.4, 0]} fontSize={0.15} color="#ffffff">Quantum Gates</Text>
              <GateButton position={[0, 0.1, 0]} label="H Gate" onClick={() => handleGate("H")} />
              <GateButton position={[0, -0.1, 0]} label="X Gate" onClick={() => handleGate("X")} />
              <GateButton position={[0, -0.3, 0]} label="Z Gate" onClick={() => handleGate("Z")} />
              <GateButton position={[0, -0.5, 0]} label="Reset |0⟩" onClick={() => { setA({re:1,im:0}); setB({re:0,im:0}) }} />
            </group>

            {/* Bloch Sphere Group */}
            {/* We position it slightly in front of the user and below eye level */}
            <group 
              ref={groupRef} 
              position={[0, 1, -1.5]} 
              scale={[0.8, 0.8, 0.8]}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerOut={handlePointerUp}
              onPointerMove={handlePointerMove}
            >
              <TranslucentSphere />
              <WireframeSphere />
              <EquatorCircle axis="xz" color="#00ffaa" opacity={0.08} />
              <EquatorCircle axis="xy" color="#00b4ff" opacity={0.06} />
              <EquatorCircle axis="yz" color="#ff3c8e" opacity={0.06} />
              <AnimatedState target={target} color="#f59e0b" />
            </group>
          </XR>
        </Canvas>
      </div>
    </div>
  );
}
