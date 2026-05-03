"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { CHAPTERS } from "@/lib/gameData";
import { isChapterUnlocked, getLevelStars, isLevelCompleted, getTotalXP } from "@/lib/playerStore";

export default function LevelMap() {
  const totalXP = getTotalXP();

  return (
    <div className="flex flex-col gap-8 w-full">
      {CHAPTERS.map((chapter, chIdx) => {
        const unlocked = isChapterUnlocked(chapter.unlockXP);
        const chapterStars = chapter.levels.reduce((sum, l) => sum + getLevelStars(l.id), 0);
        const chapterMaxStars = chapter.levels.length * 3;
        const allComplete = chapter.levels.every((l) => isLevelCompleted(l.id));

        return (
          <motion.div
            key={chapter.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: chIdx * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Chapter header */}
            <div className="flex items-center gap-4 mb-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl border transition-all duration-500"
                style={{
                  borderColor: unlocked ? `${chapter.color}40` : "var(--color-border-subtle)",
                  background: unlocked ? `${chapter.color}10` : "transparent",
                  opacity: unlocked ? 1 : 0.4,
                  boxShadow: unlocked && !allComplete ? `0 0 20px ${chapter.color}20` : "none",
                }}
              >
                {unlocked ? chapter.icon : "🔒"}
              </div>
              <div style={{ opacity: unlocked ? 1 : 0.4 }}>
                <p className="font-mono text-[10px] uppercase tracking-widest text-text-dim">
                  {chapter.subtitle}
                </p>
                <h2 className="text-xl font-bold tracking-tight" style={{ color: unlocked ? chapter.color : "var(--color-text-dim)" }}>
                  {chapter.title}
                </h2>
              </div>
              <div className="ml-auto text-right" style={{ opacity: unlocked ? 1 : 0.3 }}>
                <p className="text-sm">{"⭐".repeat(Math.min(chapterStars, chapterMaxStars))}{"☆".repeat(Math.max(0, chapterMaxStars - chapterStars))}</p>
                <p className="font-mono text-[10px] text-text-dim">
                  {unlocked ? `${chapterStars}/${chapterMaxStars} stars` : `Unlock at ${chapter.unlockXP} XP`}
                </p>
              </div>
            </div>

            {/* Levels */}
            {unlocked ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 ml-6 pl-6 border-l-2" style={{ borderColor: `${chapter.color}20` }}>
                {chapter.levels.map((level, lvIdx) => {
                  const completed = isLevelCompleted(level.id);
                  const stars = getLevelStars(level.id);
                  const isFirst = lvIdx === 0;
                  const prevCompleted = lvIdx === 0 || isLevelCompleted(chapter.levels[lvIdx - 1].id);
                  const accessible = isFirst || prevCompleted;

                  return (
                    <motion.div
                      key={level.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: chIdx * 0.1 + lvIdx * 0.08 }}
                    >
                      {accessible ? (
                        <Link href={`/quest/${chapter.id}/${level.id}`} className="block group">
                          <div
                            className="glass-panel p-4 transition-all duration-300 group-hover:scale-[1.02]"
                            style={{
                              borderColor: completed ? `${level.color}30` : "var(--color-border-subtle)",
                              background: completed ? `${level.color}05` : undefined,
                            }}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: level.color }}>
                                Level {lvIdx + 1}
                              </span>
                              {completed && <span className="text-xs">{"⭐".repeat(stars)}{"☆".repeat(3 - stars)}</span>}
                            </div>
                            <h3 className="font-bold text-sm mb-1">{level.title}</h3>
                            <p className="text-text-dim text-xs">{level.subtitle}</p>
                            <div className="flex items-center justify-between mt-3">
                              <span className="font-mono text-[10px] text-text-dim">+{level.xpReward} XP</span>
                              <span className="font-mono text-[10px] text-text-dim group-hover:text-text-primary transition-colors">
                                {completed ? "Replay →" : "Start →"}
                              </span>
                            </div>
                          </div>
                        </Link>
                      ) : (
                        <div className="glass-panel p-4 opacity-40">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-mono text-[10px] uppercase tracking-widest text-text-dim">Level {lvIdx + 1}</span>
                            <span className="text-xs">🔒</span>
                          </div>
                          <h3 className="font-bold text-sm mb-1 text-text-dim">{level.title}</h3>
                          <p className="text-text-dim text-xs">Complete previous level to unlock</p>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="ml-6 pl-6 border-l-2 border-border-subtle">
                <div className="glass-panel p-4 opacity-40 max-w-sm">
                  <p className="text-text-dim text-sm font-mono">
                    🔒 Earn {chapter.unlockXP - totalXP} more XP to unlock this chapter
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
