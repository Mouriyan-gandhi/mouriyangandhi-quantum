"use client";

import React from "react";
import { motion } from "framer-motion";
import { getRank, getNextRank, getXPProgress } from "@/lib/gameData";
import { getTotalXP, getTotalStars, getCompletedCount, loadPlayer } from "@/lib/playerStore";
import { getTotalLevelCount } from "@/lib/gameData";

export default function PlayerCard() {
  const player = loadPlayer();
  if (!player) return null;

  const xp = getTotalXP();
  const rank = getRank(xp);
  const nextRank = getNextRank(xp);
  const xpProgress = getXPProgress(xp);
  const stars = getTotalStars();
  const completed = getCompletedCount();
  const totalLevels = getTotalLevelCount();

  return (
    <div className="glass-panel p-6 relative overflow-hidden">
      {/* Background glow */}
      <div
        className="absolute top-0 right-0 w-40 h-40 rounded-full blur-[60px] opacity-20"
        style={{ background: rank.color }}
      />

      <div className="relative z-10">
        {/* Rank badge */}
        <div className="flex items-center gap-4 mb-4">
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl border"
            style={{
              borderColor: `${rank.color}40`,
              background: `${rank.color}10`,
              boxShadow: `0 0 20px ${rank.color}15`,
            }}
          >
            {rank.emoji}
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-dim">Operator</p>
            <h3 className="text-lg font-bold tracking-tight">{player.profile.name}</h3>
            <p className="font-mono text-xs uppercase tracking-widest" style={{ color: rank.color }}>
              {rank.title}
            </p>
          </div>
        </div>

        {/* XP Progress bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[10px] text-text-dim uppercase tracking-widest">
              {xp} XP
            </span>
            {nextRank && (
              <span className="font-mono text-[10px] text-text-dim">
                Next: {nextRank.emoji} {nextRank.title}
              </span>
            )}
          </div>
          <div className="w-full h-2 rounded-full bg-surface-raised overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress.percent}%` }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              style={{
                background: `linear-gradient(90deg, ${rank.color}, ${rank.color}cc)`,
                boxShadow: `0 0 10px ${rank.color}40`,
              }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-2 rounded-lg bg-surface-raised/50">
            <p className="text-lg font-bold">{stars}</p>
            <p className="font-mono text-[9px] text-text-dim uppercase">Stars</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-surface-raised/50">
            <p className="text-lg font-bold">{completed}</p>
            <p className="font-mono text-[9px] text-text-dim uppercase">Levels</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-surface-raised/50">
            <p className="text-lg font-bold">{totalLevels - completed}</p>
            <p className="font-mono text-[9px] text-text-dim uppercase">Remaining</p>
          </div>
        </div>
      </div>
    </div>
  );
}
