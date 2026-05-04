"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Text, Stars, Sparkles, Float } from "@react-three/drei";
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

const GATE_DESCRIPTIONS: Record<string, string> = {
  H: "Hadamard (H): Creates a superposition. Puts a |0⟩ state into an equal probability of being |0⟩ or |1⟩.",
  X: "Pauli-X (X): The quantum NOT gate. Flips |0⟩ to |1⟩ and |1⟩ to |0⟩.",
  Z: "Pauli-Z (Z): Flips the phase of the |1⟩ state by π (180°), leaving |0⟩ unchanged.",
  Reset: "Reset: Collapses the qubit back to the deterministic |0⟩ state.",
};

const WORLD_INFO: Record<string, { title: string; subtitle: string; color: string; description: string; }> = {
  H: {
    title: "Superposition Realm",
    subtitle: "Where dual possibilities coexist",
    color: "#8b5cf6",
    description: "Explore how Hadamard creates equal probability between |0⟩ and |1⟩.",
  },
  X: {
    title: "Flip Zone",
    subtitle: "The quantum NOT corridor",
    color: "#22d3ee",
    description: "See how the Pauli-X gate swaps states.",
  },
  Z: {
    title: "Phase Chamber",
    subtitle: "Invisible phase shifts made visible",
    color: "#fb7185",
    description: "Enter the Z gate world to feel how phase inversion works.",
  },
  T: {
    title: "Phase Spiral Atrium",
    subtitle: "A precise turn in the complex plane",
    color: "#a78bfa",
    description: "The T gate adds a π/4 phase to |1⟩ — subtle, powerful, universal.",
  },
  Reset: {
    title: "Ground State Hub",
    subtitle: "Return to the stable |0⟩ origin",
    color: "#facc15",
    description: "Reset collapses the qubit back to certainty.",
  },
};

const MOVEMENT_SPEED = 0.06;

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
  const geo = useMemo(() => new THREE.SphereGeometry(0.99, 64, 64), []);
  return (
    <mesh geometry={geo}>
      <meshPhysicalMaterial 
        color="#2288ff" 
        transmission={0.9} 
        opacity={1} 
        metalness={0.1} 
        roughness={0.05} 
        ior={1.2} 
        thickness={0.5} 
        side={THREE.DoubleSide} 
        depthWrite={false} 
      />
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
  const positionAttrRef = useRef<THREE.BufferAttribute>(null);
  const tipRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const currentPos = useRef(new THREE.Vector3(0, 1, 0));
  const targetVec = useMemo(() => new THREE.Vector3(...target), [target]);

  useFrame(() => {
    currentPos.current.lerp(targetVec, 0.06);
    if (positionAttrRef.current) {
      positionAttrRef.current.setXYZ(1, currentPos.current.x, currentPos.current.y, currentPos.current.z);
      positionAttrRef.current.needsUpdate = true;
    }
    if (tipRef.current) tipRef.current.position.copy(currentPos.current);
    if (glowRef.current) glowRef.current.position.copy(currentPos.current);
  });

  return (
    <group>
      <line>
        <bufferGeometry>
          <bufferAttribute
            ref={positionAttrRef}
            attach="attributes-position"
            args={[new Float32Array([0, 0, 0, target[0], target[1], target[2]]), 3]}
            count={2}
          />
        </bufferGeometry>
        <lineBasicMaterial color={color} linewidth={4} transparent opacity={0.9} />
      </line>
      <mesh ref={tipRef}>
        <sphereGeometry args={[0.08, 32, 32]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={3} roughness={0.2} />
      </mesh>
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.18, 32, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ─── Immersive World Components ─── */
function QuantumPedestal() {
  return (
    <group position={[0, -1.3, 0]}>
      {/* Base cylinder */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.8, 1, 0.2, 64]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Glowing ring */}
      <mesh position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.7, 0.75, 64]} />
        <meshBasicMaterial color="#00ffaa" transparent opacity={0.8} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
      {/* Holographic light pillar */}
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.7, 0.7, 1.2, 32, 1, true]} />
        <meshBasicMaterial color="#00b4ff" transparent opacity={0.05} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  );
}

function EnergyRings() {
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ring1.current) {
      ring1.current.rotation.x = t * 0.2;
      ring1.current.rotation.y = t * 0.3;
    }
    if (ring2.current) {
      ring2.current.rotation.x = -t * 0.15;
      ring2.current.rotation.y = -t * 0.25;
    }
  });

  return (
    <group>
      <mesh ref={ring1}>
        <torusGeometry args={[1.3, 0.01, 16, 100]} />
        <meshBasicMaterial color="#00ffaa" transparent opacity={0.3} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh ref={ring2}>
        <torusGeometry args={[1.4, 0.005, 16, 100]} />
        <meshBasicMaterial color="#ff3c8e" transparent opacity={0.3} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

/* ─── XR Scene ─── */
const store = createXRStore();

type XRBlochSphereProps = {
  initialWorld?: "H" | "X" | "Z" | "T" | "Reset";
  onImmersiveChange?: (immersive: boolean) => void;
};
type LearningMode = "free" | "guided";
type Mission = {
  id: string;
  title: string;
  instruction: string;
  expectedGate: "H" | "X" | "Z" | "T" | "Reset";
  concept: string;
};
type LessonTrack = {
  id: string;
  name: string;
  subtitle: string;
  missions: Mission[];
};
type SelfPath = {
  id: string;
  title: string;
  why: string;
  sequence: Array<"H" | "X" | "Z" | "T" | "Reset" | "M">;
};

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}

function normalizeState(a: Complex, b: Complex) {
  const norm = Math.sqrt(a.re ** 2 + a.im ** 2 + b.re ** 2 + b.im ** 2) || 1;
  return { a: { re: a.re / norm, im: a.im / norm }, b: { re: b.re / norm, im: b.im / norm } };
}

function useHeldKeys() {
  const keysRef = useRef<Record<string, boolean>>({});
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.repeat) return;
      keysRef.current[e.key.toLowerCase()] = true;
    };
    const up = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);
  return keysRef;
}

function KeyboardFlyRig({
  active,
  onFirstMove,
}: {
  active: boolean;
  onFirstMove?: () => void;
}) {
  const keys = useHeldKeys();
  const { camera } = useThree();
  const movedOnce = useRef(false);

  useFrame(() => {
    if (!active) return;

    const k = keys.current;
    const forward = !!(k["w"] || k["arrowup"]);
    const back = !!(k["s"] || k["arrowdown"]);
    const left = !!(k["a"] || k["arrowleft"]);
    const right = !!(k["d"] || k["arrowright"]);
    const up = !!k["e"];
    const down = !!k["q"];

    const dx = (right ? 1 : 0) - (left ? 1 : 0);
    const dz = (back ? 1 : 0) - (forward ? 1 : 0);
    const dy = (up ? 1 : 0) - (down ? 1 : 0);

    if (dx === 0 && dy === 0 && dz === 0) return;

    if (!movedOnce.current) {
      movedOnce.current = true;
      onFirstMove?.();
    }

    // Move relative to where the camera is facing (ignoring pitch to keep “walk” intuitive).
    const yaw = camera.rotation.y;
    const dirForward = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    const dirRight = new THREE.Vector3(dirForward.z, 0, -dirForward.x);

    const v = new THREE.Vector3();
    v.addScaledVector(dirForward, dz);
    v.addScaledVector(dirRight, dx);
    v.y += dy;
    if (v.lengthSq() > 0) v.normalize();

    camera.position.addScaledVector(v, MOVEMENT_SPEED);
  });

  return null;
}

function GateWorld({
  world,
}: {
  world: string | null;
}) {
  if (!world) return null;
  const info = WORLD_INFO[world] ?? WORLD_INFO.Reset;
  const color = info.color;
  const fogColor = new THREE.Color("#020617").lerp(new THREE.Color(color), 0.25);

  return (
    <group>
      <fog attach="fog" args={[fogColor, 2.5, 12]} />

      {/* Subtle “floor” plate */}
      <mesh position={[0, -0.35, -1.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[5, 96]} />
        <meshStandardMaterial color="#061426" roughness={0.9} metalness={0.2} />
      </mesh>

      {/* World signage */}
      <group position={[0, 1.8, -3.4]}>
        <Text fontSize={0.22} color={color}>
          {info.title}
        </Text>
        <Text position={[0, -0.24, 0]} fontSize={0.09} color="#cbd5e1">
          {info.subtitle}
        </Text>
        <Text position={[0, -0.44, 0]} fontSize={0.06} color="#94a3b8" maxWidth={2.4} lineHeight={1.35}>
          {info.description}
        </Text>
      </group>

      {/* A “feelable” environment: orbiting rings + beacon pillars */}
      <Float speed={1.25} rotationIntensity={0.35} floatIntensity={0.15}>
        <mesh position={[0, 0.75, -2.1]} rotation={[0.2, 0.8, 0]}>
          <torusGeometry args={[0.95, 0.018, 24, 180]} />
          <meshBasicMaterial color={color} transparent opacity={0.55} blending={THREE.AdditiveBlending} />
        </mesh>
      </Float>
      <Float speed={1.6} rotationIntensity={0.45} floatIntensity={0.2}>
        <mesh position={[0, 0.75, -2.1]} rotation={[1.1, 0.1, 0.6]}>
          <torusGeometry args={[1.15, 0.01, 24, 180]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.18} blending={THREE.AdditiveBlending} />
        </mesh>
      </Float>

      {Array.from({ length: 10 }).map((_, i) => {
        const t = i / 10;
        const angle = t * Math.PI * 2;
        const r = 2.4 + 0.4 * Math.sin(i * 1.7);
        const x = Math.cos(angle) * r;
        const z = -1.6 + Math.sin(angle) * r;
        const h = 0.4 + 1.2 * clamp01(0.2 + 0.8 * Math.sin(i * 2.3));
        return (
          <mesh key={i} position={[x, -0.35 + h / 2, z]}>
            <cylinderGeometry args={[0.035, 0.035, h, 16]} />
            <meshStandardMaterial color="#0b1220" emissive={color} emissiveIntensity={0.6} roughness={0.35} />
          </mesh>
        );
      })}
    </group>
  );
}

const LESSON_TRACKS: LessonTrack[] = [
  {
    id: "foundations",
    name: "Foundations",
    subtitle: "Start from basics with clear intuition",
    missions: [
      {
        id: "f1",
        title: "Create Superposition",
        instruction: "From |0⟩, apply H to split outcomes into 50/50.",
        expectedGate: "H",
        concept: "H rotates the state to the equator, creating equal measurement probabilities.",
      },
      {
        id: "f2",
        title: "Bit Flip",
        instruction: "Apply X to flip the qubit from |0⟩ to |1⟩.",
        expectedGate: "X",
        concept: "X is the quantum NOT gate: north pole ↔ south pole on Bloch sphere.",
      },
      {
        id: "f3",
        title: "Reset and Repeat",
        instruction: "Use Reset to bring the qubit back to |0⟩ before the next experiment.",
        expectedGate: "Reset",
        concept: "Reset gives you a clean baseline for learning loops.",
      },
    ],
  },
  {
    id: "phase",
    name: "Phase Explorer",
    subtitle: "Feel invisible phase changes and compare effects",
    missions: [
      {
        id: "p1",
        title: "Prepare a phase-sensitive state",
        instruction: "Apply H first so phase shifts become observable after more operations.",
        expectedGate: "H",
        concept: "Phase behavior is easiest to study on superposition states.",
      },
      {
        id: "p2",
        title: "Apply Z phase flip",
        instruction: "Apply Z and watch orientation change while probabilities can stay similar.",
        expectedGate: "Z",
        concept: "Z flips the phase of |1⟩, shaping interference potential.",
      },
      {
        id: "p3",
        title: "Fine phase tuning with T",
        instruction: "Apply T for a smaller phase increment and compare trajectory.",
        expectedGate: "T",
        concept: "T introduces a quarter-phase and is crucial for universal control.",
      },
    ],
  },
  {
    id: "challenge",
    name: "Challenge Sprint",
    subtitle: "Fast mixed-gate training for retention",
    missions: [
      {
        id: "c1",
        title: "Superposition launch",
        instruction: "Start by applying H.",
        expectedGate: "H",
        concept: "Good starts matter: this enables richer transformations.",
      },
      {
        id: "c2",
        title: "Bit inversion",
        instruction: "Now apply X.",
        expectedGate: "X",
        concept: "You just moved between poles in one operation.",
      },
      {
        id: "c3",
        title: "Phase kick",
        instruction: "Apply Z to add a phase change.",
        expectedGate: "Z",
        concept: "Phase + amplitude interplay creates interference behavior.",
      },
      {
        id: "c4",
        title: "Precision finish",
        instruction: "Apply T as a refined final move.",
        expectedGate: "T",
        concept: "You completed a mixed gate routine.",
      },
    ],
  },
];

const SELF_PATHS: SelfPath[] = [
  {
    id: "custom-superposition",
    title: "Build then test superposition",
    why: "Learn by preparing |+⟩ and measuring multiple times.",
    sequence: ["H", "M", "Reset"],
  },
  {
    id: "flip-and-compare",
    title: "Flip states and compare",
    why: "Understand how X moves the Bloch vector between poles.",
    sequence: ["X", "Reset", "H", "X"],
  },
  {
    id: "phase-story",
    title: "Phase story path",
    why: "Experience phase impact with H → Z → T routine.",
    sequence: ["H", "Z", "T", "Reset"],
  },
];

const GATE_KEY_HINT: Record<Mission["expectedGate"], string> = {
  H: "1",
  X: "2",
  Z: "3",
  T: "4",
  Reset: "R",
};

export default function XRBlochSphere({ initialWorld, onImmersiveChange }: XRBlochSphereProps) {
  const [a, setA] = useState<Complex>({ re: 1, im: 0 });
  const [b, setB] = useState<Complex>({ re: 0, im: 0 });
  const [lastAction, setLastAction] = useState<string>("Initialize");
  const [selectedWorld, setSelectedWorld] = useState<string | null>(initialWorld ?? null);
  const [showMovementHint, setShowMovementHint] = useState(true);
  const [learningMode, setLearningMode] = useState<LearningMode>("free");
  const [selectedTrackId, setSelectedTrackId] = useState<string>(LESSON_TRACKS[0].id);
  const [selectedPathId, setSelectedPathId] = useState<string>(SELF_PATHS[0].id);
  const [missionIndex, setMissionIndex] = useState(0);
  const [coachMessage, setCoachMessage] = useState("Explore freely: drag the Bloch sphere, move with WASD, and apply any gate.");
  const [history, setHistory] = useState<Array<{ a: Complex; b: Complex; action: string }>>([]);
  const [recentGates, setRecentGates] = useState<Array<string>>([]);
  const [measurementText, setMeasurementText] = useState<string | null>(null);
  const [showShortcuts, setShowShortcuts] = useState(true);
  const [guidedCompleted, setGuidedCompleted] = useState(false);
  const [immersiveMode, setImmersiveMode] = useState<"inline" | "ar" | "vr">("inline");
  const [xrError, setXrError] = useState<string | null>(null);
  
  // Interactive dragging rotation for the sphere group
  const groupRef = useRef<THREE.Group>(null);
  const [isDragging, setIsDragging] = useState(false);
  const prevPoint = useRef<THREE.Vector3>(new THREE.Vector3());

  const bloch = stateToBloch(a, b);
  const target: [number, number, number] = [bloch.x, bloch.z, bloch.y]; // map for Three.js Y-up
  const p0 = a.re * a.re + a.im * a.im;
  const p1 = b.re * b.re + b.im * b.im;
  const activeTrack = LESSON_TRACKS.find((track) => track.id === selectedTrackId) ?? LESSON_TRACKS[0];
  const activePath = SELF_PATHS.find((path) => path.id === selectedPathId) ?? SELF_PATHS[0];
  const currentMission = activeTrack.missions[missionIndex] ?? activeTrack.missions[0];
  const expectedKey = GATE_KEY_HINT[currentMission.expectedGate];
  const isImmersive = immersiveMode !== "inline";

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setIsDragging(true);
    prevPoint.current.copy(e.point);
    (e.target as Element)?.setPointerCapture?.(e.pointerId); // desktop fallback
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    setIsDragging(false);
    (e.target as Element)?.releasePointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (isDragging && groupRef.current) {
      const deltaX = e.point.x - prevPoint.current.x;
      const deltaY = e.point.y - prevPoint.current.y;
      groupRef.current.rotation.y += deltaX * 5;
      groupRef.current.rotation.x += deltaY * 5;
      prevPoint.current.copy(e.point);
    }
  };

  const handleGate = (gate: string) => {
    setHistory((prev) => [...prev, { a, b, action: lastAction }]);
    setMeasurementText(null);
    if (gate === "Reset") {
      setA({ re: 1, im: 0 });
      setB({ re: 0, im: 0 });
      setSelectedWorld("Reset");
    } else {
      const res = applyGate(a, b, gate);
      const n = normalizeState(res.a, res.b);
      setA(n.a);
      setB(n.b);
      setSelectedWorld(gate);
    }
    setLastAction(gate);
    setShowMovementHint(true);
    setRecentGates((prev) => [...prev.slice(-7), gate]);

    if (learningMode === "guided") {
      if (gate === currentMission.expectedGate) {
        if (missionIndex < activeTrack.missions.length - 1) {
          const nextMission = activeTrack.missions[missionIndex + 1];
          const nextKey = GATE_KEY_HINT[nextMission.expectedGate];
          setMissionIndex((idx) => idx + 1);
          setCoachMessage(
            `Great! ${currentMission.concept} Next: "${nextMission.title}". Press ${nextKey} or click "${nextMission.expectedGate}" to continue.`
          );
        } else {
          setGuidedCompleted(true);
          setCoachMessage(
            "Excellent! You completed all guided stages. Switch to Free Explore and create your own gate sequence."
          );
        }
      } else {
        setCoachMessage(
          `For this stage, use "${currentMission.expectedGate}" (press ${expectedKey}) first. Hint: ${currentMission.instruction}`
        );
      }
    } else {
      const required = activePath.sequence;
      const matched = required.slice(0, recentGates.length + 1).every((g, idx) => {
        if (g === "M") return true;
        return (idx < recentGates.length ? recentGates[idx] : gate) === g;
      });
      const nextNeeded = required[recentGates.length + 1];
      if (matched && nextNeeded) {
        setCoachMessage(
          `Nice. You are following "${activePath.title}". Next suggested step: ${nextNeeded === "M" ? "Measure (M key)" : `Apply ${nextNeeded}`}.`
        );
      } else if (matched && !nextNeeded) {
        setCoachMessage(`Great self-learning run completed: "${activePath.title}". Try another path or build your own sequence.`);
      } else {
        setCoachMessage(`You applied ${gate}. Keep exploring, or follow the "${activePath.title}" path shown in the coach panel.`);
      }
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setA(previous.a);
    setB(previous.b);
    setLastAction(`Undo → ${previous.action}`);
    setCoachMessage("Undid last action. Try another gate and compare the trajectory.");
  };

  const handleMeasure = () => {
    const result = Math.random() < p0 ? "0" : "1";
    if (result === "0") {
      setA({ re: 1, im: 0 });
      setB({ re: 0, im: 0 });
    } else {
      setA({ re: 0, im: 0 });
      setB({ re: 1, im: 0 });
    }
    setLastAction(`Measure → |${result}⟩`);
    setMeasurementText(`Measured |${result}⟩ (expected P0=${(p0 * 100).toFixed(1)}%, P1=${(p1 * 100).toFixed(1)}%)`);
    setCoachMessage("Measurement collapses superposition to a classical outcome. Rebuild the state and test again.");
  };

  const handleEnterAR = async () => {
    setXrError(null);
    try {
      await store.enterAR();
      setImmersiveMode("ar");
      onImmersiveChange?.(true);
    } catch {
      setImmersiveMode("inline");
      onImmersiveChange?.(false);
      setXrError("AR could not start. Use a WebXR-compatible phone/headset browser and allow camera permissions.");
    }
  };

  const handleEnterVR = async () => {
    setXrError(null);
    try {
      await store.enterVR();
      setImmersiveMode("vr");
      onImmersiveChange?.(true);
    } catch {
      setImmersiveMode("inline");
      onImmersiveChange?.(false);
      setXrError("VR could not start. Connect a WebXR-compatible headset/browser and try again.");
    }
  };

  useEffect(() => {
    if (!initialWorld) return;
    setSelectedWorld(initialWorld);
    if (initialWorld === "Reset") {
      setA({ re: 1, im: 0 });
      setB({ re: 0, im: 0 });
      setLastAction("Reset");
      return;
    }
    if (initialWorld === "H" || initialWorld === "X" || initialWorld === "Z" || initialWorld === "T") {
      const res = applyGate({ re: 1, im: 0 }, { re: 0, im: 0 }, initialWorld);
      const n = normalizeState(res.a, res.b);
      setA(n.a);
      setB(n.b);
      setLastAction(initialWorld);
    }
  }, [initialWorld]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "1") handleGate("H");
      if (k === "2") handleGate("X");
      if (k === "3") handleGate("Z");
      if (k === "4") handleGate("T");
      if (k === "r") handleGate("Reset");
      if (k === "m") handleMeasure();
      if (k === "u") handleUndo();
      if (k === "l") {
        setLearningMode((prev) => (prev === "free" ? "guided" : "free"));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [a, b, currentMission.expectedGate, expectedKey, history.length, lastAction, learningMode, missionIndex, p0, p1]);

  useEffect(() => {
    let prevImmersive = false;
    const timer = window.setInterval(() => {
      const state = (store as unknown as { getState?: () => { session?: XRSession | null } }).getState?.();
      const active = !!state?.session;
      if (active !== prevImmersive) {
        prevImmersive = active;
        if (!active) {
          setImmersiveMode("inline");
          onImmersiveChange?.(false);
        }
      }
    }, 400);
    return () => window.clearInterval(timer);
  }, [onImmersiveChange]);

  const GateButton = ({
    position,
    label,
    onClick,
    width = 0.4,
  }: {
    position: [number, number, number];
    label: string;
    onClick: () => void;
    width?: number;
  }) => {
    const [hovered, setHovered] = useState(false);
    return (
      <group position={position} onClick={onClick} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
        <mesh>
          <boxGeometry args={[width, 0.15, 0.02]} />
          <meshPhysicalMaterial 
            color={hovered ? "#00ffaa" : "#0f172a"} 
            emissive={hovered ? "#00ffaa" : "#004488"} 
            emissiveIntensity={hovered ? 0.8 : 0.2}
            transmission={0.8}
            opacity={1}
            roughness={0.1}
          />
        </mesh>
        <Text position={[0, 0, 0.015]} fontSize={0.06} color="#ffffff" anchorX="center" anchorY="middle">
          {label}
        </Text>
      </group>
    );
  };

  return (
    <div className="w-full h-full flex flex-col items-center bg-void">
      <div className="flex gap-4 p-4 z-10 w-full justify-center border-b border-white/10 bg-black/50 backdrop-blur-md">
        <div className="flex flex-col items-center mr-auto">
          <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">Quantum Realm XR</h2>
          <p className="text-sm text-gray-400">Interactive Learning Environment</p>
        </div>
        <button className="px-6 py-2 rounded-xl border border-blue-500/50 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 font-mono font-bold transition-all" onClick={handleEnterAR}>
          Enter AR
        </button>
        <button className="px-6 py-2 rounded-xl border border-amber-500/50 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-mono font-bold transition-all" onClick={handleEnterVR}>
          Enter VR
        </button>
        <button
          className={`px-4 py-2 rounded-xl border font-mono font-bold transition-all ${
            learningMode === "guided"
              ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-200"
              : "border-fuchsia-400/60 bg-fuchsia-500/15 text-fuchsia-200"
          }`}
          onClick={() =>
            setLearningMode((prev) => {
              const next = prev === "free" ? "guided" : "free";
                if (next === "guided") {
                  const firstMission = (LESSON_TRACKS.find((t) => t.id === selectedTrackId) ?? LESSON_TRACKS[0]).missions[0];
                setCoachMessage(
                    `Guided mode active: ${activeTrack.name}. Stage 1 starts with "${firstMission.expectedGate}" (press ${GATE_KEY_HINT[firstMission.expectedGate]}).`
                );
              } else {
                setCoachMessage("Free Explore active. Build your own learning path.");
              }
              return next;
            })
          }
        >
          Mode: {learningMode === "free" ? "Free Explore" : "Guided Lesson"}
        </button>
      </div>

      <div className="w-full flex-grow relative">
        <Canvas camera={{ position: [0, 1.5, 4] }}>
          <color attach="background" args={["#020617"]} />
          {!isImmersive && <Stars radius={10} depth={50} count={2000} factor={4} saturation={0} fade speed={1} />}
          {!isImmersive && <Sparkles count={100} scale={5} size={2} speed={0.4} opacity={0.2} color="#00ffaa" />}
          
          <XR store={store}>
            <ambientLight intensity={0.4} />
            <hemisphereLight groundColor="#000000" color="#4466ff" intensity={0.5} />
            <pointLight position={[5, 5, 5]} intensity={0.8} color="#ffffff" />
            <pointLight position={[target[0]*2, target[1]*2 + 1, target[2]*2 - 1.5]} intensity={1} color="#f59e0b" distance={5} />

            <KeyboardFlyRig
              active={true}
              onFirstMove={() => setShowMovementHint(false)}
            />

            <GateWorld world={selectedWorld} />

            {/* Head-up display panel */}
            <group position={isImmersive ? [-0.85, 1.3, -1.3] : [-1.8, 1.5, -1.5]} rotation={isImmersive ? [0, 0.22, 0] : [0, 0.4, 0]} scale={isImmersive ? 0.7 : 1}>
              <mesh>
                <planeGeometry args={[1.6, 1.2]} />
                <meshPhysicalMaterial color="#0f172a" transmission={0.9} opacity={1} roughness={0.2} metalness={0.5} />
              </mesh>
              <mesh position={[0, 0, -0.01]}>
                <planeGeometry args={[1.65, 1.25]} />
                <meshBasicMaterial color="#00b4ff" transparent opacity={0.3} />
              </mesh>
              <Text position={[-0.7, 0.45, 0.01]} fontSize={0.1} color="#00ffaa" anchorX="left">Learning Hub</Text>
              <Text position={[-0.7, 0.25, 0.01]} fontSize={0.06} color="#ffffff" anchorX="left">State: α|0⟩ + β|1⟩</Text>
              <Text position={[-0.7, 0.05, 0.01]} fontSize={0.06} color="#ffffff" anchorX="left">Action:</Text>
              <Text position={[-0.3, 0.05, 0.01]} fontSize={0.06} color="#f59e0b" anchorX="left">{lastAction}</Text>
              <Text position={[-0.7, -0.03, 0.01]} fontSize={0.05} color="#38bdf8" anchorX="left">
                P0: {(p0 * 100).toFixed(1)}%  P1: {(p1 * 100).toFixed(1)}%
              </Text>
              <Text position={[-0.7, -0.15, 0.01]} fontSize={0.045} color="#94a3b8" anchorX="left" maxWidth={1.4} lineHeight={1.5}>
                {lastAction === "Initialize" ? "Select a gate to manipulate the qubit state." : GATE_DESCRIPTIONS[lastAction]}
              </Text>
            </group>

            {/* Floating UI Panel for Gates */}
            <group position={isImmersive ? [0.95, 1.2, -1.3] : [1.8, 1.2, -1.5]} rotation={isImmersive ? [0, -0.2, 0] : [0, -0.4, 0]} scale={isImmersive ? 0.7 : 1}>
              <Text position={[0, 0.5, 0]} fontSize={0.12} color="#00ffaa">Quantum Gates</Text>
              <GateButton position={[0, 0.25, 0]} label="Hadamard (H)" onClick={() => handleGate("H")} width={0.8} />
              <GateButton position={[0, 0.05, 0]} label="Pauli-X (NOT)" onClick={() => handleGate("X")} width={0.8} />
              <GateButton position={[0, -0.15, 0]} label="Pauli-Z" onClick={() => handleGate("Z")} width={0.8} />
              <GateButton position={[0, -0.35, 0]} label="T gate" onClick={() => handleGate("T")} width={0.8} />
              <GateButton position={[0, -0.55, 0]} label="Reset |0⟩" onClick={() => handleGate("Reset")} width={0.8} />
            </group>

            {/* The main interactive Bloch Sphere with pedestal and energy rings */}
            <group position={isImmersive ? [0, 1, -1.2] : [0, 1, -1.5]} scale={isImmersive ? 0.82 : 1}>
              <QuantumPedestal />
              <EnergyRings />
              
              <Float speed={2} rotationIntensity={0.1} floatIntensity={0.2} floatingRange={[-0.05, 0.05]}>
                <group 
                  ref={groupRef} 
                  scale={[0.8, 0.8, 0.8]}
                  onPointerDown={handlePointerDown}
                  onPointerUp={handlePointerUp}
                  onPointerOut={handlePointerUp}
                  onPointerMove={handlePointerMove}
                >
                  <TranslucentSphere />
                  <WireframeSphere />
                  <EquatorCircle axis="xz" color="#00ffaa" opacity={0.15} />
                  <EquatorCircle axis="xy" color="#00b4ff" opacity={0.1} />
                  <EquatorCircle axis="yz" color="#ff3c8e" opacity={0.1} />
                  <AnimatedState target={target} color="#f59e0b" />
                </group>
              </Float>
            </group>
          </XR>
        </Canvas>

        {!isImmersive && (
        <div className="absolute top-4 right-4 rounded-2xl bg-black/70 border border-white/10 p-4 text-xs text-white max-w-sm">
          <p className="font-semibold text-sm mb-2">Learning Coach ({learningMode})</p>
          <div className="mb-2">
            <p className="text-[11px] text-gray-300 mb-1">Lesson Track</p>
            <div className="flex gap-1 flex-wrap">
              {LESSON_TRACKS.map((track) => (
                <button
                  key={track.id}
                  onClick={() => {
                    setSelectedTrackId(track.id);
                    setMissionIndex(0);
                    setGuidedCompleted(false);
                    setCoachMessage(`Track changed to "${track.name}". Start with ${track.missions[0].expectedGate}.`);
                  }}
                  className={`px-2 py-1 rounded border text-[11px] ${
                    track.id === selectedTrackId
                      ? "border-emerald-300/60 bg-emerald-500/15 text-emerald-200"
                      : "border-white/20 hover:bg-white/10"
                  }`}
                >
                  {track.name}
                </button>
              ))}
            </div>
            <p className="mt-1 text-[11px] text-gray-400">{activeTrack.subtitle}</p>
          </div>
          {learningMode === "guided" ? (
            <div className="space-y-1 text-gray-200">
              <p className="text-emerald-300">Mission {Math.min(missionIndex + 1, activeTrack.missions.length)}/{activeTrack.missions.length}: {currentMission.title}</p>
              <p>{currentMission.instruction}</p>
              <p className="text-amber-300 mt-1">
                Do this now: press <strong>{expectedKey}</strong> or click gate <strong>{currentMission.expectedGate}</strong>
              </p>
              {guidedCompleted && (
                <p className="text-emerald-300 font-semibold">Guided journey complete. You can now practice in Free Explore mode.</p>
              )}
              <div className="mt-2 rounded-lg border border-white/15 bg-white/5 p-2">
                <p className="font-semibold text-[11px] mb-1">Step Path</p>
                {activeTrack.missions.map((mission, idx) => {
                  const status = idx < missionIndex ? "done" : idx === missionIndex ? "current" : "next";
                  return (
                    <p key={mission.id} className={status === "done" ? "text-emerald-300" : status === "current" ? "text-amber-300" : "text-gray-400"}>
                      {idx + 1}. {mission.expectedGate} - {mission.title} [{status}]
                    </p>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-2 text-gray-200">
              <p>Create your own experiments: choose any gate order, move inside the world, then measure.</p>
              <p className="text-[11px] text-gray-300">Optional self-learning paths:</p>
              <div className="flex flex-wrap gap-1">
                {SELF_PATHS.map((path) => (
                  <button
                    key={path.id}
                    onClick={() => {
                      setSelectedPathId(path.id);
                      setRecentGates([]);
                      setCoachMessage(`Path switched to "${path.title}". Start with ${path.sequence[0]}.`);
                    }}
                    className={`px-2 py-1 rounded border text-[11px] ${
                      path.id === selectedPathId
                        ? "border-sky-300/60 bg-sky-500/15 text-sky-200"
                        : "border-white/20 hover:bg-white/10"
                    }`}
                  >
                    {path.title}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-sky-300">{activePath.why}</p>
              <p className="text-[11px] text-gray-300">
                Suggested sequence: {activePath.sequence.join(" -> ")}
              </p>
            </div>
          )}
          <p className="mt-2 text-sky-300">{coachMessage}</p>
          {measurementText && <p className="mt-2 text-amber-300">{measurementText}</p>}
          <div className="mt-3 flex gap-2 flex-wrap">
            {learningMode === "guided" && (
              <button
                onClick={() => handleGate(currentMission.expectedGate)}
                className="px-2 py-1 rounded border border-amber-300/50 text-amber-200 hover:bg-amber-300/10"
              >
                Do Required Gate ({currentMission.expectedGate})
              </button>
            )}
            <button onClick={handleUndo} className="px-2 py-1 rounded border border-white/20 hover:bg-white/10">Undo</button>
            <button onClick={handleMeasure} className="px-2 py-1 rounded border border-white/20 hover:bg-white/10">Measure</button>
            <button
              onClick={() => {
                setMissionIndex(0);
                setGuidedCompleted(false);
                setCoachMessage("Guided lesson restarted. Begin with the first mission.");
                handleGate("Reset");
              }}
              className="px-2 py-1 rounded border border-white/20 hover:bg-white/10"
            >
              Restart Lesson
            </button>
            <button onClick={() => setShowShortcuts((v) => !v)} className="px-2 py-1 rounded border border-white/20 hover:bg-white/10">
              {showShortcuts ? "Hide Keys" : "Show Keys"}
            </button>
          </div>
        </div>
        )}

        {xrError && (
          <div className="absolute top-4 left-4 rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2 text-xs text-red-100 max-w-md">
            {xrError}
          </div>
        )}

        {!isImmersive && showMovementHint && (
          <div className="absolute bottom-4 left-4 rounded-2xl bg-black/70 border border-white/10 p-4 text-sm text-white max-w-sm">
            <p className="font-semibold mb-2">Move like AR/VR:</p>
            <p>W / ↑ : forward</p>
            <p>S / ↓ : backward</p>
            <p>A / ← : left</p>
            <p>D / → : right</p>
            <p>E : up, Q : down</p>
            {showShortcuts && (
              <>
                <p className="mt-2 text-xs text-gray-200">1:H  2:X  3:Z  4:T  R:Reset</p>
                <p className="text-xs text-gray-200">M:Measure  U:Undo  L:Mode toggle</p>
              </>
            )}
            <p className="mt-2 text-xs text-gray-300">Click a gate to teleport into that world and explore the learning environment.</p>
          </div>
        )}
      </div>
    </div>
  );
}
