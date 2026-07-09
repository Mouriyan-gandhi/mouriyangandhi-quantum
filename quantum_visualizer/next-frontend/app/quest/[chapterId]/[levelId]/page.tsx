"use client";

import React, { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { getChapter, getLevel, getNextLevel } from "@/lib/gameData";
import { completeLevel, playerExists, isChapterUnlocked } from "@/lib/playerStore";

import StoryPanel from "@/components/game/StoryPanel";
import ConceptExplainer from "@/components/game/ConceptExplainer";
import ChallengeArena from "@/components/game/ChallengeArena";
import XPCounter from "@/components/game/XPCounter";

type GamePhase = "story" | "learn" | "challenge" | "result";

export default function LevelPage({ params }: { params: Promise<{ chapterId: string; levelId: string }> }) {
  const { chapterId, levelId } = use(params);
  const router = useRouter();
  const [phase, setPhase] = useState<GamePhase>("story");
  const [resultData, setResultData] = useState<{ stars: number; gatesUsed: number } | null>(null);
  const [showXP, setShowXP] = useState(false);

  const chapter = getChapter(chapterId);
  const level = getLevel(chapterId, levelId);

  useEffect(() => {
    if (!playerExists()) {
      router.push("/register");
      return;
    }
    if (chapter && !isChapterUnlocked(chapter.unlockXP)) {
      router.push("/quest");
    }
  }, [router, chapter]);

  if (!chapter || !level) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="glass-panel p-8 text-center">
          <p className="text-2xl mb-2">❌</p>
          <p className="text-text-dim font-mono text-sm">Level not found</p>
          <Link href="/quest" className="text-quantum-green font-mono text-xs mt-4 block hover:underline">
            ← Back to Quest Map
          </Link>
        </div>
      </div>
    );
  }

  const handleStoryComplete = () => {
    if (level.concepts.length > 0) {
      setPhase("learn");
    } else {
      setPhase("challenge");
    }
  };

  const handleLearnComplete = () => {
    setPhase("challenge");
  };

  const handleChallengeComplete = (stars: number, gatesUsed: number) => {
    setResultData({ stars, gatesUsed });
    completeLevel(level.id, stars, gatesUsed, level.xpReward);
    setShowXP(true);
    setPhase("result");
  };

  const nextLevel = getNextLevel(chapterId, levelId);

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Level header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <Link
            href="/quest"
            className="w-8 h-8 rounded-lg border border-border-subtle flex items-center justify-center text-text-dim hover:text-text-primary hover:border-white/10 transition-all font-mono text-sm"
          >
            ←
          </Link>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-text-dim">
              {chapter.subtitle} · {level.title}
            </p>
            <h1 className="text-xl font-bold tracking-tight" style={{ color: level.color }}>
              {level.subtitle}
            </h1>
          </div>
        </div>

        {/* Phase indicator */}
        <div className="flex items-center gap-2">
          {(["story", "learn", "challenge", "result"] as GamePhase[]).map((p, i) => {
            const labels = ["📖", "🧠", "🎮", "🏆"];
            const isActive = p === phase;
            const isPast = (["story", "learn", "challenge", "result"] as GamePhase[]).indexOf(phase) > i;
            return (
              <div
                key={p}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all duration-300"
                style={{
                  background: isActive ? `${level.color}15` : isPast ? `${level.color}08` : "transparent",
                  border: `1px solid ${isActive ? `${level.color}40` : isPast ? `${level.color}20` : "var(--color-border-subtle)"}`,
                  opacity: isActive ? 1 : isPast ? 0.7 : 0.3,
                }}
              >
                {labels[i]}
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Phase content */}
      <AnimatePresence mode="wait">
        {phase === "story" && level.story.length > 0 && (
          <motion.div key={`story-${level.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <StoryPanel beats={level.story} onComplete={handleStoryComplete} chapterColor={level.color} />
          </motion.div>
        )}

        {phase === "story" && level.story.length === 0 && (
          <motion.div key={`no-story-${level.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Auto-advance if no story */}
            {(() => { handleStoryComplete(); return null; })()}
          </motion.div>
        )}

        {phase === "learn" && (
          <motion.div key={`learn-${level.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ConceptExplainer concepts={level.concepts} onComplete={handleLearnComplete} chapterColor={level.color} />
          </motion.div>
        )}

        {phase === "challenge" && (
          <motion.div key={`challenge-${level.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ChallengeArena challenge={level.challenge} chapterColor={level.color} onComplete={handleChallengeComplete} />
          </motion.div>
        )}

        {phase === "result" && resultData && (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="glass-panel p-10 text-center relative overflow-hidden"
          >
            <div
              className="absolute inset-0 opacity-10"
              style={{
                background: `radial-gradient(circle at 50% 50%, ${level.color}, transparent 70%)`,
              }}
            />
            <div className="relative z-10">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                className="text-6xl mb-4"
              >
                🏆
              </motion.div>
              <h2 className="text-4xl font-bold tracking-tight mb-4" style={{ color: level.color }}>
                Mission Complete!
              </h2>
              <p className="text-text-secondary text-lg mb-8">{level.title} — {level.subtitle}</p>

              {/* Stars */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="text-4xl mb-6 flex items-center justify-center gap-1"
              >
                {[1, 2, 3].map((s) => (
                  <motion.span
                    key={s}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.6 + s * 0.2, type: "spring", stiffness: 400 }}
                  >
                    {s <= resultData.stars ? "⭐" : "☆"}
                  </motion.span>
                ))}
              </motion.div>

              {/* Stats */}
              <div className="flex items-center justify-center gap-6 mb-8 text-text-secondary text-sm">
                <span>Gates used: <strong className="text-text-primary">{resultData.gatesUsed}</strong></span>
                <span>XP earned: <strong style={{ color: level.color }}>+{level.xpReward}</strong></span>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-center gap-3">
                <Link
                  href="/quest"
                  className="px-5 py-2.5 rounded-xl font-mono text-xs uppercase tracking-widest border border-border-subtle text-text-dim hover:text-text-secondary transition-all"
                >
                  ← Quest Map
                </Link>
                {nextLevel && (
                  <Link
                    href={`/quest/${nextLevel.chapterId}/${nextLevel.levelId}`}
                    className="btn-quantum"
                    onClick={() => {
                      setPhase("story");
                      setResultData(null);
                      setShowXP(false);
                    }}
                  >
                    Next Mission →
                  </Link>
                )}
                {!nextLevel && (
                  <div className="px-5 py-2.5 rounded-xl font-mono text-xs uppercase tracking-widest border border-quantum-green/30 text-quantum-green bg-quantum-green/10">
                    🎉 All missions complete!
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* XP popup */}
      <XPCounter amount={level.xpReward} show={showXP} color={level.color} />
    </div>
  );
}
