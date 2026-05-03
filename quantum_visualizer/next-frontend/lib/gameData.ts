// ============================================
// QUANTUMQUEST — GAME DATA
// All chapters, levels, challenges, ranks, and story content
// ============================================

export interface StoryBeat {
  narrator: string;
  text: string;
  highlight?: string; // keyword to glow
}

export interface ConceptStep {
  title: string;
  explanation: string;
  analogy?: string;
  blochDemo?: { gates: string[]; description: string };
}

export interface ChallengeConfig {
  targetVector: { x: number; y: number; z: number };
  maxGates: number;
  allowedGates: string[];
  numQubits: number;
  hint: string;
}

export interface Level {
  id: string;
  chapterId: string;
  title: string;
  subtitle: string;
  xpReward: number;
  story: StoryBeat[];
  concepts: ConceptStep[];
  challenge: ChallengeConfig;
  color: string;
}

export interface Chapter {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  color: string;
  glowColor: string;
  unlockXP: number; // XP needed to unlock this chapter
  levels: Level[];
}

export interface Rank {
  id: string;
  title: string;
  emoji: string;
  minXP: number;
  color: string;
}

// ─── RANKS ───
export const RANKS: Rank[] = [
  { id: "novice", title: "Quantum Novice", emoji: "🔬", minXP: 0, color: "#7a7a8e" },
  { id: "explorer", title: "Wave Explorer", emoji: "🌊", minXP: 100, color: "#00b4ff" },
  { id: "engineer", title: "Gate Engineer", emoji: "⚡", minXP: 300, color: "#ffbe0b" },
  { id: "wizard", title: "Qubit Wizard", emoji: "🧙‍♂️", minXP: 600, color: "#9b5de5" },
  { id: "overlord", title: "Quantum Overlord", emoji: "👑", minXP: 1000, color: "#ff3c8e" },
  { id: "architect", title: "Reality Architect", emoji: "🌌", minXP: 1500, color: "#00ffaa" },
];

export function getRank(xp: number): Rank {
  return [...RANKS].reverse().find((r) => xp >= r.minXP) || RANKS[0];
}

export function getNextRank(xp: number): Rank | null {
  const current = getRank(xp);
  const idx = RANKS.findIndex((r) => r.id === current.id);
  return idx < RANKS.length - 1 ? RANKS[idx + 1] : null;
}

export function getXPProgress(xp: number): { current: number; next: number; percent: number } {
  const rank = getRank(xp);
  const nextRank = getNextRank(xp);
  if (!nextRank) return { current: xp, next: xp, percent: 100 };
  const rangeStart = rank.minXP;
  const rangeEnd = nextRank.minXP;
  const progress = xp - rangeStart;
  const total = rangeEnd - rangeStart;
  return { current: progress, next: total, percent: Math.min(100, (progress / total) * 100) };
}

// ─── GATE PALETTE ───
export const ALL_GATES = [
  { id: "H", label: "H", name: "Hadamard", color: "#00ffaa", description: "Creates superposition — puts qubit in equal mix of |0⟩ and |1⟩" },
  { id: "X", label: "X", name: "Pauli-X (NOT)", color: "#ff3c8e", description: "Flips |0⟩ to |1⟩ and vice versa — the quantum NOT gate" },
  { id: "Y", label: "Y", name: "Pauli-Y", color: "#ffbe0b", description: "Rotates 180° around Y-axis — flip with a phase twist" },
  { id: "Z", label: "Z", name: "Pauli-Z", color: "#00b4ff", description: "Flips the phase — |1⟩ gets a minus sign" },
  { id: "T", label: "T", name: "T Gate (π/8)", color: "#9b5de5", description: "Rotates 45° around Z-axis — adds subtle phase" },
  { id: "S", label: "S", name: "S Gate (π/4)", color: "#9b5de5", description: "Rotates 90° around Z-axis — quarter turn in phase" },
];

// ─── CHAPTERS & LEVELS ───
export const CHAPTERS: Chapter[] = [
  // ══════════════ CHAPTER 1: THE QUBIT ══════════════
  {
    id: "ch1",
    title: "The Qubit",
    subtitle: "Chapter 1",
    description: "Your first quantum processor. One qubit. Infinite possibilities.",
    icon: "⚛️",
    color: "#00ffaa",
    glowColor: "rgba(0,255,170,0.15)",
    unlockXP: 0,
    levels: [
      {
        id: "ch1-lv1",
        chapterId: "ch1",
        title: "Awakening",
        subtitle: "Create Your First Superposition",
        xpReward: 50,
        color: "#00ffaa",
        story: [
          {
            narrator: "Q-CORP AI",
            text: "Welcome, Operator. You've been chosen for a reason.",
          },
          {
            narrator: "Q-CORP AI",
            text: "The multiverse is destabilizing. Quantum decoherence is spreading across dimensions.",
            highlight: "decoherence",
          },
          {
            narrator: "Q-CORP AI",
            text: "Your mission: master quantum mechanics. Start with the most fundamental unit — the qubit.",
            highlight: "qubit",
          },
          {
            narrator: "Q-CORP AI",
            text: "A classical bit is 0 or 1. A qubit can be both at once. This is called superposition.",
            highlight: "superposition",
          },
        ],
        concepts: [
          {
            title: "What is a Qubit?",
            explanation: "A qubit is the basic unit of quantum information. Unlike classical bits (0 or 1), a qubit can exist in a superposition — a blend of both states simultaneously.",
            analogy: "Think of a coin spinning in the air. It's not heads or tails — it's both until it lands. That's superposition.",
          },
          {
            title: "The Bloch Sphere",
            explanation: "We visualize a qubit's state on a Bloch sphere. The north pole is |0⟩, south pole is |1⟩. The equator represents equal superpositions.",
            blochDemo: { gates: [], description: "This is |0⟩ — the starting state. The arrow points straight up." },
          },
          {
            title: "The Hadamard Gate",
            explanation: "The Hadamard gate (H) puts a qubit into equal superposition. It rotates the state from the pole to the equator of the Bloch sphere.",
            blochDemo: { gates: ["H"], description: "After H gate: the arrow now points along +X — equal superposition!" },
          },
        ],
        challenge: {
          targetVector: { x: 1, y: 0, z: 0 },
          maxGates: 1,
          allowedGates: ["H", "X"],
          numQubits: 1,
          hint: "Only one gate needed. It creates superposition...",
        },
      },
      {
        id: "ch1-lv2",
        chapterId: "ch1",
        title: "The Flip",
        subtitle: "Invert Reality",
        xpReward: 50,
        color: "#ff3c8e",
        story: [
          {
            narrator: "Q-CORP AI",
            text: "Excellent work, Operator. You've created your first superposition.",
          },
          {
            narrator: "Q-CORP AI",
            text: "Now learn the most basic transformation — the NOT gate. In quantum computing, we call it Pauli-X.",
            highlight: "Pauli-X",
          },
          {
            narrator: "Q-CORP AI",
            text: "It flips |0⟩ to |1⟩. Simple, but essential. Every master starts here.",
          },
        ],
        concepts: [
          {
            title: "The X Gate (NOT)",
            explanation: "The Pauli-X gate is the quantum equivalent of a classical NOT. It flips |0⟩ to |1⟩ and |1⟩ to |0⟩.",
            analogy: "Like flipping a light switch. On becomes off, off becomes on.",
            blochDemo: { gates: ["X"], description: "After X gate: the arrow flips from north pole to south pole — |0⟩ becomes |1⟩." },
          },
        ],
        challenge: {
          targetVector: { x: 0, y: 0, z: -1 },
          maxGates: 1,
          allowedGates: ["H", "X"],
          numQubits: 1,
          hint: "Flip the qubit from |0⟩ to |1⟩. Which gate does NOT?",
        },
      },
      {
        id: "ch1-lv3",
        chapterId: "ch1",
        title: "The Other Side",
        subtitle: "Reach the |−⟩ State",
        xpReward: 75,
        color: "#00b4ff",
        story: [
          {
            narrator: "Q-CORP AI",
            text: "You're progressing fast. But superposition has a dark twin — the minus state.",
            highlight: "minus state",
          },
          {
            narrator: "Q-CORP AI",
            text: "The |−⟩ state looks the same as |+⟩ when measured... but it carries a hidden phase. This phase is the secret weapon of quantum computing.",
            highlight: "hidden phase",
          },
        ],
        concepts: [
          {
            title: "Phase Matters",
            explanation: "In quantum mechanics, phase is invisible to measurement but crucial for computation. The |+⟩ and |−⟩ states give the same measurement probabilities, but interfere differently.",
            analogy: "Two ocean waves can look identical in height, but if one is 'flipped' (negative phase), they cancel when they meet. That's destructive interference.",
          },
          {
            title: "Combining Gates",
            explanation: "To reach |−⟩, you need to combine gates. Try X then H, or H then Z. Both paths lead to the same destination.",
            blochDemo: { gates: ["X", "H"], description: "X flips to |1⟩, then H creates superposition → |−⟩ state on -X axis." },
          },
        ],
        challenge: {
          targetVector: { x: -1, y: 0, z: 0 },
          maxGates: 2,
          allowedGates: ["H", "X", "Z"],
          numQubits: 1,
          hint: "First flip, then superpose. Two gates, one destination.",
        },
      },
    ],
  },

  // ══════════════ CHAPTER 2: GATES OF POWER ══════════════
  {
    id: "ch2",
    title: "Gates of Power",
    subtitle: "Chapter 2",
    description: "Each gate is a tool. Master them to shape reality itself.",
    icon: "⚡",
    color: "#ffbe0b",
    glowColor: "rgba(255,190,11,0.15)",
    unlockXP: 150,
    levels: [
      {
        id: "ch2-lv1",
        chapterId: "ch2",
        title: "The Y Axis",
        subtitle: "Reach the |i⟩ State",
        xpReward: 75,
        color: "#9b5de5",
        story: [
          {
            narrator: "Q-CORP AI",
            text: "Welcome to the Gate Lab, Operator. You've mastered X and H. Now meet the phase gates.",
          },
          {
            narrator: "Q-CORP AI",
            text: "The S gate rotates around the Z-axis by 90°. Combined with H, it can reach states invisible to X and Z alone.",
            highlight: "S gate",
          },
        ],
        concepts: [
          {
            title: "The S Gate",
            explanation: "S rotates the phase by 90° (π/2). On the Bloch sphere, it spins the equatorial plane by a quarter turn.",
            analogy: "If Z is a full U-turn, S is a sharp right turn.",
            blochDemo: { gates: ["H", "S"], description: "H → equator (+X), then S → rotates to +Y axis. The |i⟩ state!" },
          },
        ],
        challenge: {
          targetVector: { x: 0, y: 1, z: 0 },
          maxGates: 2,
          allowedGates: ["H", "X", "Z", "S"],
          numQubits: 1,
          hint: "Get to the equator first, then rotate 90° around Z.",
        },
      },
      {
        id: "ch2-lv2",
        chapterId: "ch2",
        title: "Precision",
        subtitle: "Create the T State",
        xpReward: 75,
        color: "#ffbe0b",
        story: [
          {
            narrator: "Q-CORP AI",
            text: "The T gate is subtle — a 45° phase rotation. But in quantum error correction, it's the most precious resource.",
            highlight: "T gate",
          },
          {
            narrator: "Q-CORP AI",
            text: "Master this, and you'll understand why quantum computers need 'magic states' to be truly powerful.",
          },
        ],
        concepts: [
          {
            title: "The T Gate (π/8)",
            explanation: "T rotates phase by 45° (π/4). It's called π/8 because of how it appears in the matrix representation. T is the key to universal quantum computation.",
            blochDemo: { gates: ["H", "T"], description: "H → equator, T → 45° rotation. The vector is now between +X and +Y." },
          },
        ],
        challenge: {
          targetVector: { x: 0.7071, y: 0.7071, z: 0 },
          maxGates: 2,
          allowedGates: ["H", "X", "Z", "T", "S"],
          numQubits: 1,
          hint: "Hadamard puts you on the equator. T rotates π/4 around Z.",
        },
      },
      {
        id: "ch2-lv3",
        chapterId: "ch2",
        title: "Full Rotation",
        subtitle: "Master the Y Gate",
        xpReward: 100,
        color: "#ff3c8e",
        story: [
          {
            narrator: "Q-CORP AI",
            text: "The Pauli-Y gate is... unique. It combines a bit flip AND a phase flip simultaneously.",
            highlight: "Pauli-Y",
          },
          {
            narrator: "Q-CORP AI",
            text: "Think of it as X and Z happening at once. Pure quantum weirdness.",
          },
        ],
        concepts: [
          {
            title: "The Y Gate",
            explanation: "Y = iXZ. It flips the qubit while also adding a phase of i (imaginary unit). On the Bloch sphere, it rotates 180° around the Y-axis.",
            analogy: "If X is a somersault and Z is a twist, Y is both at the same time — a full corkscrew.",
          },
        ],
        challenge: {
          targetVector: { x: -0.7071, y: 0, z: -0.7071 },
          maxGates: 3,
          allowedGates: ["H", "X", "Y", "Z", "T", "S"],
          numQubits: 1,
          hint: "X → H gets you to |−⟩. What rotates out of the equatorial plane?",
        },
      },
      {
        id: "ch2-lv4",
        chapterId: "ch2",
        title: "The Gauntlet",
        subtitle: "Mystery State Challenge",
        xpReward: 150,
        color: "#00ffaa",
        story: [
          {
            narrator: "Q-CORP AI",
            text: "Final test of this chapter. No hints this time. You have all the tools. Find the path.",
          },
        ],
        concepts: [],
        challenge: {
          targetVector: { x: 0, y: -1, z: 0 },
          maxGates: 3,
          allowedGates: ["H", "X", "Y", "Z", "T", "S"],
          numQubits: 1,
          hint: "Think about which axis you need and how to get a negative direction.",
        },
      },
    ],
  },

  // ══════════════ CHAPTER 3: ENTANGLEMENT ══════════════
  {
    id: "ch3",
    title: "Entanglement",
    subtitle: "Chapter 3",
    description: "Two particles, one fate. Einstein called it spooky action at a distance.",
    icon: "🔗",
    color: "#ff3c8e",
    glowColor: "rgba(255,60,142,0.15)",
    unlockXP: 400,
    levels: [
      {
        id: "ch3-lv1",
        chapterId: "ch3",
        title: "Spooky Action",
        subtitle: "Create a Bell State",
        xpReward: 100,
        color: "#ff3c8e",
        story: [
          {
            narrator: "Q-CORP AI",
            text: "Einstein hated it. Schrödinger was puzzled by it. Entanglement.",
            highlight: "Entanglement",
          },
          {
            narrator: "Q-CORP AI",
            text: "When two qubits are entangled, measuring one instantly determines the other — no matter the distance.",
          },
          {
            narrator: "Q-CORP AI",
            text: "This isn't science fiction. It's been proven experimentally thousands of times. It's real. And it's your next weapon.",
          },
        ],
        concepts: [
          {
            title: "What is Entanglement?",
            explanation: "Entanglement creates a quantum correlation between particles. Their states become linked — you can't describe one without the other.",
            analogy: "Imagine two magic dice. No matter how far apart, they always land on the same number. Not because they communicate, but because they share a quantum bond.",
          },
          {
            title: "The CNOT Gate",
            explanation: "CNOT (Controlled-NOT) entangles two qubits. If the control qubit is |1⟩, it flips the target. If |0⟩, it does nothing. H + CNOT = Bell State.",
          },
        ],
        challenge: {
          targetVector: { x: 0, y: 0, z: 0 }, // Maximally entangled = mixed state
          maxGates: 2,
          allowedGates: ["H", "X", "CX"],
          numQubits: 2,
          hint: "H on qubit 0, then CNOT from 0→1. The classic Bell state recipe.",
        },
      },
      {
        id: "ch3-lv2",
        chapterId: "ch3",
        title: "Three's Company",
        subtitle: "GHZ State",
        xpReward: 125,
        color: "#9b5de5",
        story: [
          {
            narrator: "Q-CORP AI",
            text: "Two entangled qubits are impressive. Three? That's a GHZ state — the most fragile, most powerful entanglement.",
            highlight: "GHZ state",
          },
        ],
        concepts: [
          {
            title: "GHZ States",
            explanation: "A GHZ (Greenberger-Horne-Zeilinger) state entangles 3+ qubits. It's |000⟩ + |111⟩ — all zeros or all ones, nothing in between. Measuring ANY qubit collapses ALL of them.",
          },
        ],
        challenge: {
          targetVector: { x: 0, y: 0, z: 0 },
          maxGates: 3,
          allowedGates: ["H", "X", "CX"],
          numQubits: 3,
          hint: "H on qubit 0, CNOT 0→1, CNOT 0→2. Chain the entanglement!",
        },
      },
    ],
  },

  // ══════════════ CHAPTER 4: TELEPORTATION ══════════════
  {
    id: "ch4",
    title: "Teleportation",
    subtitle: "Chapter 4",
    description: "You can't move matter. But you can move information — instantly.",
    icon: "🌀",
    color: "#00b4ff",
    glowColor: "rgba(0,180,255,0.15)",
    unlockXP: 650,
    levels: [
      {
        id: "ch4-lv1",
        chapterId: "ch4",
        title: "The Protocol",
        subtitle: "Quantum Teleportation",
        xpReward: 150,
        color: "#00b4ff",
        story: [
          {
            narrator: "Q-CORP AI",
            text: "Teleportation. Not the sci-fi kind — no atoms flying through space.",
            highlight: "Teleportation",
          },
          {
            narrator: "Q-CORP AI",
            text: "Quantum teleportation transfers the STATE of a qubit to another, using entanglement and two classical bits.",
          },
          {
            narrator: "Q-CORP AI",
            text: "The original state is destroyed in the process. Information is moved, not copied. The no-cloning theorem guarantees it.",
            highlight: "no-cloning theorem",
          },
        ],
        concepts: [
          {
            title: "How Teleportation Works",
            explanation: "Step 1: Create entangled pair. Step 2: Sender entangles their qubit with half of the pair. Step 3: Measure and send classical bits. Step 4: Receiver applies corrections. State teleported!",
            analogy: "Like sending a secret recipe by giving your friend a sealed ingredient kit (entanglement), then calling to say 'add salt' or 'add sugar' (classical bits). They reconstruct the dish perfectly.",
          },
        ],
        challenge: {
          targetVector: { x: 0, y: 0, z: 0 },
          maxGates: 5,
          allowedGates: ["H", "X", "Z", "CX", "CZ"],
          numQubits: 3,
          hint: "Build the Bell pair (H+CNOT on Q1,Q2), then Bell measurement (CNOT+H on Q0,Q1), then corrections (CX+CZ).",
        },
      },
    ],
  },

  // ══════════════ CHAPTER 5: THE SEARCH ══════════════
  {
    id: "ch5",
    title: "The Search",
    subtitle: "Chapter 5",
    description: "Finding a needle in a quantum haystack — in √N time.",
    icon: "🔍",
    color: "#ffbe0b",
    glowColor: "rgba(255,190,11,0.15)",
    unlockXP: 850,
    levels: [
      {
        id: "ch5-lv1",
        chapterId: "ch5",
        title: "Grover's Oracle",
        subtitle: "Amplitude Amplification",
        xpReward: 150,
        color: "#ffbe0b",
        story: [
          {
            narrator: "Q-CORP AI",
            text: "Classical search: check every item. N items = N checks. Quantum search: √N. That's Grover's algorithm.",
            highlight: "Grover's algorithm",
          },
          {
            narrator: "Q-CORP AI",
            text: "For a database of 1 million items, classical needs 1 million checks. Grover needs 1,000.",
          },
        ],
        concepts: [
          {
            title: "How Grover's Works",
            explanation: "1) Put all qubits in superposition. 2) Oracle marks the target state with a phase flip. 3) Diffusion operator amplifies the marked state. 4) Repeat √N times. 5) Measure — you get the answer!",
            analogy: "Imagine shouting in a canyon where only the right echo bounces back louder each time. After enough bounces, the right answer drowns out everything else.",
          },
        ],
        challenge: {
          targetVector: { x: 0, y: 0, z: -1 }, // After Grover's, qubit should be in |11⟩
          maxGates: 6,
          allowedGates: ["H", "X", "Z", "CX", "CZ"],
          numQubits: 2,
          hint: "H on both → CZ (oracle) → H on both → X on both → CZ → X on both → H on both. The Grover iteration!",
        },
      },
    ],
  },

  // ══════════════ CHAPTER 6: FOURIER'S SECRET ══════════════
  {
    id: "ch6",
    title: "Fourier's Secret",
    subtitle: "Chapter 6",
    description: "The transform that breaks encryption. The backbone of quantum advantage.",
    icon: "🌊",
    color: "#9b5de5",
    glowColor: "rgba(155,93,229,0.15)",
    unlockXP: 1100,
    levels: [
      {
        id: "ch6-lv1",
        chapterId: "ch6",
        title: "The Transform",
        subtitle: "Quantum Fourier Transform",
        xpReward: 200,
        color: "#9b5de5",
        story: [
          {
            narrator: "Q-CORP AI",
            text: "This is it, Operator. The crown jewel. The Quantum Fourier Transform.",
            highlight: "Quantum Fourier Transform",
          },
          {
            narrator: "Q-CORP AI",
            text: "QFT converts quantum states into frequency space. It's exponentially faster than the classical FFT.",
          },
          {
            narrator: "Q-CORP AI",
            text: "Shor's algorithm uses QFT to factor large numbers — breaking RSA encryption. This is why quantum computing matters.",
            highlight: "Shor's algorithm",
          },
        ],
        concepts: [
          {
            title: "What is QFT?",
            explanation: "The Quantum Fourier Transform decomposes a quantum state into its frequency components. It uses controlled phase rotations and swaps to achieve this transformation.",
            analogy: "Like a prism splitting white light into a rainbow. QFT splits a quantum state into its 'frequency colors'.",
          },
        ],
        challenge: {
          targetVector: { x: 1, y: 0, z: 0 },
          maxGates: 4,
          allowedGates: ["H", "X", "Z", "S", "T", "CX", "CZ", "SWAP"],
          numQubits: 2,
          hint: "H on Q1, controlled-phase, H on Q0, SWAP. The basic 2-qubit QFT.",
        },
      },
    ],
  },
];

// ─── HELPER FUNCTIONS ───
export function getChapter(chapterId: string): Chapter | undefined {
  return CHAPTERS.find((c) => c.id === chapterId);
}

export function getLevel(chapterId: string, levelId: string): Level | undefined {
  const chapter = getChapter(chapterId);
  return chapter?.levels.find((l) => l.id === levelId);
}

export function getAllLevels(): Level[] {
  return CHAPTERS.flatMap((c) => c.levels);
}

export function getTotalLevelCount(): number {
  return getAllLevels().length;
}

export function getNextLevel(chapterId: string, levelId: string): { chapterId: string; levelId: string } | null {
  const chapter = getChapter(chapterId);
  if (!chapter) return null;
  
  const levelIdx = chapter.levels.findIndex((l) => l.id === levelId);
  
  // Next level in same chapter
  if (levelIdx < chapter.levels.length - 1) {
    return { chapterId, levelId: chapter.levels[levelIdx + 1].id };
  }
  
  // First level of next chapter
  const chapterIdx = CHAPTERS.findIndex((c) => c.id === chapterId);
  if (chapterIdx < CHAPTERS.length - 1) {
    const nextChapter = CHAPTERS[chapterIdx + 1];
    return { chapterId: nextChapter.id, levelId: nextChapter.levels[0].id };
  }
  
  return null;
}
