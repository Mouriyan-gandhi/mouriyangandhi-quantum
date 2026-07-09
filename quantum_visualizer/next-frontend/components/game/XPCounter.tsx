"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface XPCounterProps {
  amount: number;
  show: boolean;
  color?: string;
}

export default function XPCounter({ amount, show, color = "#00ffaa" }: XPCounterProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (show) {
      setVisible(true);
      const timer = setTimeout(() => setVisible(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [show]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed top-1/2 left-1/2 z-[100] pointer-events-none"
          initial={{ opacity: 0, y: -40, x: "-50%", scale: 0.5 }}
          animate={{ opacity: 1, y: -160, scale: 1.2 }}
          exit={{ opacity: 0, y: -240, scale: 0.8 }}
          transition={{ duration: 2.0, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className="font-mono text-4xl font-bold tracking-tight"
            style={{
              color,
              textShadow: `0 0 30px ${color}60, 0 0 60px ${color}30`,
            }}
          >
            +{amount} XP
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
