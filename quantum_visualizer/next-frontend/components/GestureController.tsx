"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import Webcam from "react-webcam";

// Manually define connections to avoid broken imports
const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8], // Index
  [5, 9], [9, 10], [10, 11], [11, 12], // Middle
  [9, 13], [13, 14], [14, 15], [15, 16], // Ring
  [13, 17], [17, 18], [18, 19], [19, 20], // Pinky
  [0, 17] // Palm base
];

interface GestureControllerProps {
  onHandData?: (results: any) => void;
  onGesture?: (gesture: string) => void;
  active?: boolean;
}

declare global {
  interface Window {
    Hands: any;
    drawConnectors: any;
    drawLandmarks: any;
  }
}

export default function GestureController({ onHandData, onGesture, active = true }: GestureControllerProps) {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const requestRef = useRef<number | null>(null);

  const onResults = useCallback((results: any) => {
    if (!canvasRef.current || !webcamRef.current?.video) return;
    const canvasCtx = canvasRef.current.getContext("2d");
    if (!canvasCtx) return;

    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0 && window.drawConnectors) {
      for (const landmarks of results.multiHandLandmarks) {
        window.drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, { color: "#00ffaa", lineWidth: 4 });
        window.drawLandmarks(canvasCtx, landmarks, { color: "#00b4ff", lineWidth: 1, radius: 2 });
      }
      
      // Simple Pinch Detection (Safely check for landmarks)
      const landmarks = results.multiHandLandmarks[0];
      if (landmarks && landmarks[4] && landmarks[8]) {
        const distance = Math.sqrt(
          Math.pow(landmarks[4].x - landmarks[8].x, 2) + 
          Math.pow(landmarks[4].y - landmarks[8].y, 2)
        );
        if (distance < 0.05) onGesture?.("pinch");
      }

      onHandData?.(results);
    }
    canvasCtx.restore();
  }, [onHandData, onGesture]);

  useEffect(() => {
    if (!active) return;

    // Wait for CDN scripts to be ready
    const initHands = () => {
      if (!window.Hands) {
        setTimeout(initHands, 500);
        return;
      }

      const hands = new window.Hands({
        locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      });

      hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      hands.onResults(onResults);

      const processVideo = async () => {
        if (webcamRef.current?.video && webcamRef.current.video.readyState === 4) {
          try {
            await hands.send({ image: webcamRef.current.video });
          } catch (e) {
            console.error("Hands send error:", e);
          }
        }
        requestRef.current = requestAnimationFrame(processVideo);
      };

      processVideo().then(() => setIsLoaded(true));

      return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
        hands.close();
      };
    };

    const cleanup = initHands();
    return () => {
      if (cleanup) cleanup();
    };
  }, [active, onResults]);

  if (!active) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] group">
      <div className="relative w-40 h-28 rounded-2xl overflow-hidden border border-white/5 bg-void/40 backdrop-blur-md shadow-2xl transition-all duration-700 group-hover:w-56 group-hover:h-40 group-hover:border-quantum-green/30 group-hover:bg-void/80">
        <Webcam
          ref={webcamRef}
          mirrored
          className="absolute inset-0 w-full h-full object-cover opacity-20 grayscale transition-opacity group-hover:opacity-40"
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover z-10 opacity-60"
          width={640}
          height={480}
          style={{ transform: "scaleX(-1)" }}
        />
        <div className="absolute top-2 left-3 z-20 flex items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full ${isLoaded ? "bg-quantum-green shadow-[0_0_8px_rgba(0,255,170,0.5)]" : "bg-text-dim"}`} />
          <span className="font-mono text-[8px] text-text-dim uppercase tracking-widest group-hover:text-text-primary">
            {isLoaded ? "Spatial Sync" : "Initializing..."}
          </span>
        </div>
      </div>
    </div>
  );
}
