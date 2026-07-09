import React from "react";
import GroverMaze from "@/components/visualizers/GroverMaze";

export default function GroverMazePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] w-full">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-glow text-[#00b4ff]">Grover's Search Maze</h1>
        <p className="text-text-secondary max-w-2xl mx-auto">
          Instead of checking every room one by one (which takes O(N) steps), Grover&apos;s algorithm uses quantum interference.{" "}
          The <strong>Oracle</strong> flips the phase of the target room (making its amplitude negative).{" "}
          Then, the <strong>Diffusion</strong> operator amplifies the negative amplitude while shrinking the others.{" "}
          This finds the room in just O(&#x221A;N) steps!
        </p>
      </div>
      
      <GroverMaze />
    </div>
  );
}
