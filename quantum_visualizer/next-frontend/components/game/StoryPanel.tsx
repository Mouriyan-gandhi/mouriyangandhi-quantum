"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { StoryBeat } from "@/lib/gameData";

interface StoryPanelProps {
  beats: StoryBeat[];
  onComplete: () => void;
  chapterColor: string;
}

export default function StoryPanel({ beats, onComplete, chapterColor }: StoryPanelProps) {
  const [currentBeat, setCurrentBeat] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const beat = beats[currentBeat];
  const isLast = currentBeat === beats.length - 1;

  // Typewriter effect
  useEffect(() => {
    if (!beat) return;
    setIsTyping(true);
    setDisplayedText("");
    let idx = 0;
    const text = beat.text;
    const interval = setInterval(() => {
      idx++;
      setDisplayedText(text.slice(0, idx));
      if (idx >= text.length) {
        clearInterval(interval);
        setIsTyping(false);
      }
    }, 28);
    return () => clearInterval(interval);
  }, [currentBeat, beat]);

  const handleContinue = useCallback(() => {
    if (isTyping) {
      // Skip typing, show full text
      setDisplayedText(beat.text);
      setIsTyping(false);
      return;
    }
    if (isLast) {
      onComplete();
    } else {
      setCurrentBeat((prev) => prev + 1);
    }
  }, [isTyping, isLast, beat, onComplete]);

  // Highlight keywords in text
  const renderText = (text: string, highlight?: string) => {
    if (!highlight) return text;
    const parts = text.split(new RegExp(`(${highlight})`, "gi"));
    return parts.map((part, i) =>
      part.toLowerCase() === highlight.toLowerCase() ? (
        <span key={i} className="text-glow font-bold" style={{ color: chapterColor }}>
          {part}
        </span>
      ) : (
        <span key={i}>{part}</span>
      )
    );
  };

  if (!beat) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative w-full min-h-[400px] flex flex-col items-center justify-center overflow-hidden rounded-2xl"
      style={{
        background: `radial-gradient(ellipse 80% 60% at 50% 40%, ${chapterColor}08, transparent), var(--color-surface)`,
      }}
    >
      {/* Floating particles background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {mounted && [...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full"
            style={{ background: chapterColor, opacity: 0.2 }}
            initial={{
              x: Math.random() * 100 + "%",
              y: Math.random() * 100 + "%",
            }}
            animate={{
              y: [null, `-${20 + Math.random() * 40}px`],
              opacity: [0.1, 0.4, 0.1],
            }}
            transition={{
              duration: 3 + Math.random() * 4,
              repeat: Infinity,
              delay: Math.random() * 3,
            }}
          />
        ))}
      </div>

      {/* Progress dots */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-2">
        {beats.map((_, i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full transition-all duration-500"
            style={{
              background: i <= currentBeat ? chapterColor : "rgba(255,255,255,0.1)",
              boxShadow: i === currentBeat ? `0 0 10px ${chapterColor}` : "none",
              transform: i === currentBeat ? "scale(1.3)" : "scale(1)",
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-2xl px-8 py-16 text-center">
        {/* Narrator tag */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentBeat}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full font-mono text-[10px] uppercase tracking-[0.2em] mb-8 border"
              style={{
                color: chapterColor,
                borderColor: `${chapterColor}30`,
                background: `${chapterColor}10`,
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ background: chapterColor, boxShadow: `0 0 6px ${chapterColor}` }}
              />
              {beat.narrator}
            </div>

            {/* Story text */}
            <p className="text-2xl md:text-3xl font-light leading-relaxed text-text-primary tracking-tight">
              {renderText(displayedText, beat.highlight)}
              {isTyping && (
                <span
                  className="inline-block w-0.5 h-7 ml-1 align-middle animate-pulse"
                  style={{ background: chapterColor }}
                />
              )}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Continue button */}
      <motion.button
        onClick={handleContinue}
        className="absolute bottom-8 font-mono text-sm uppercase tracking-widest transition-all duration-300 flex items-center gap-2 px-6 py-3 rounded-xl border"
        style={{
          color: isTyping ? "var(--color-text-dim)" : chapterColor,
          borderColor: isTyping ? "var(--color-border-subtle)" : `${chapterColor}40`,
          background: isTyping ? "transparent" : `${chapterColor}10`,
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.98 }}
      >
        {isTyping ? "Skip" : isLast ? "Begin Training →" : "Continue →"}
      </motion.button>

      {/* Bottom glow line */}
      <div
        className="absolute bottom-0 left-0 w-full h-[2px]"
        style={{
          background: `linear-gradient(90deg, transparent, ${chapterColor}40, transparent)`,
        }}
      />
    </motion.div>
  );
}
