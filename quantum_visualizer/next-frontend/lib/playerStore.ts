// ============================================
// QUANTUMQUEST — PLAYER STATE MANAGEMENT
// localStorage-backed, upgradeable to Firebase later
// ============================================

const STORAGE_KEY = "quantumquest-player";

export interface PlayerProfile {
  name: string;
  knowledgeLevel: "beginner" | "intermediate" | "enthusiast";
  createdAt: string;
}

export interface LevelCompletion {
  stars: number; // 1-3
  gatesUsed: number;
  completedAt: string;
  xpEarned: number;
}

export interface PlayerProgress {
  completedLevels: Record<string, LevelCompletion>; // levelId -> completion
  totalXP: number;
  currentChapter: string;
  currentLevel: string;
}

export interface PlayerState {
  profile: PlayerProfile;
  progress: PlayerProgress;
}

// ─── DEFAULT STATE ───
const DEFAULT_STATE: PlayerState = {
  profile: {
    name: "",
    knowledgeLevel: "beginner",
    createdAt: "",
  },
  progress: {
    completedLevels: {},
    totalXP: 0,
    currentChapter: "ch1",
    currentLevel: "ch1-lv1",
  },
};

// ─── CORE FUNCTIONS ───

export function loadPlayer(): PlayerState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PlayerState;
  } catch {
    return null;
  }
}

export function savePlayer(state: PlayerState): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function playerExists(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(STORAGE_KEY) !== null;
}

export function createPlayer(name: string, knowledgeLevel: PlayerProfile["knowledgeLevel"]): PlayerState {
  const state: PlayerState = {
    ...DEFAULT_STATE,
    profile: {
      name,
      knowledgeLevel,
      createdAt: new Date().toISOString(),
    },
    progress: {
      ...DEFAULT_STATE.progress,
    },
  };
  savePlayer(state);
  return state;
}

export function resetPlayer(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

// ─── PROGRESS FUNCTIONS ───

export function completeLevel(
  levelId: string,
  stars: number,
  gatesUsed: number,
  xpReward: number
): PlayerState | null {
  const state = loadPlayer();
  if (!state) return null;

  const existing = state.progress.completedLevels[levelId];
  
  // Only update if better performance or first completion
  if (!existing || stars > existing.stars) {
    const xpDiff = existing ? xpReward - existing.xpEarned : xpReward;
    
    state.progress.completedLevels[levelId] = {
      stars,
      gatesUsed,
      completedAt: new Date().toISOString(),
      xpEarned: xpReward,
    };
    state.progress.totalXP += Math.max(0, xpDiff);
  }

  savePlayer(state);
  return state;
}

export function isLevelCompleted(levelId: string): boolean {
  const state = loadPlayer();
  return !!state?.progress.completedLevels[levelId];
}

export function getLevelStars(levelId: string): number {
  const state = loadPlayer();
  return state?.progress.completedLevels[levelId]?.stars || 0;
}

export function getTotalStars(): number {
  const state = loadPlayer();
  if (!state) return 0;
  return Object.values(state.progress.completedLevels).reduce((sum, c) => sum + c.stars, 0);
}

export function getTotalXP(): number {
  const state = loadPlayer();
  return state?.progress.totalXP || 0;
}

export function getCompletedCount(): number {
  const state = loadPlayer();
  if (!state) return 0;
  return Object.keys(state.progress.completedLevels).length;
}

export function isChapterUnlocked(chapterUnlockXP: number): boolean {
  return getTotalXP() >= chapterUnlockXP;
}

export function updateCurrentPosition(chapterId: string, levelId: string): void {
  const state = loadPlayer();
  if (!state) return;
  state.progress.currentChapter = chapterId;
  state.progress.currentLevel = levelId;
  savePlayer(state);
}
