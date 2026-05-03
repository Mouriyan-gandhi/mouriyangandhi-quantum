"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { playerExists, loadPlayer } from "@/lib/playerStore";
import dynamic from "next/dynamic";

const PlayerCard = dynamic(() => import("@/components/game/PlayerCard"), { ssr: false });
const LevelMap = dynamic(() => import("@/components/game/LevelMap"), { ssr: false });

export default function QuestPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!playerExists()) {
      router.push("/register");
    } else {
      setReady(true);
    }
  }, [router]);

  if (!ready) return null;

  const player = loadPlayer();

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="glass-panel p-8 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-quantum-green/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-quantum-blue/5 rounded-full blur-[80px]" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start gap-6">
          <div className="flex-grow">
            <span className="chip mb-4">
              <span className="dot" />
              MISSION CONTROL
            </span>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">
              Quantum<span className="text-quantum-green">Quest</span>
            </h1>
            <p className="text-text-secondary text-lg max-w-xl leading-relaxed">
              Master quantum computing through story-driven challenges.
              Each chapter unlocks new concepts, gates, and skills.
            </p>
            <div className="flex gap-3 mt-5">
              <Link
                href="/playground"
                className="px-4 py-2 rounded-xl font-mono text-xs uppercase tracking-widest border border-border-subtle text-text-dim hover:text-quantum-violet hover:border-quantum-violet/30 transition-all"
              >
                🔧 Sandbox Mode
              </Link>
            </div>
          </div>

          {/* Player Card */}
          <div className="w-full lg:w-80 shrink-0">
            <PlayerCard />
          </div>
        </div>
      </motion.div>

      {/* Level Map */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="font-mono text-xs text-text-dim uppercase tracking-widest mb-4">
          📍 Mission Map
        </p>
        <LevelMap />
      </motion.div>
    </div>
  );
}
