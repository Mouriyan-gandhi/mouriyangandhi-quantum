"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

const GLOSSARY_TERMS = [
  {
    term: "Qubit",
    definition: "A quantum bit, the fundamental unit of quantum information. Unlike classical bits (0 or 1), qubits can exist in superposition states.",
    category: "Basics"
  },
  {
    term: "Superposition",
    definition: "A quantum state where a qubit exists in multiple states simultaneously until measured.",
    category: "Basics"
  },
  {
    term: "Bloch Sphere",
    definition: "A 3D geometric representation of qubit states. The surface of the sphere represents all possible pure quantum states.",
    category: "Visualization"
  },
  {
    term: "Quantum Gate",
    definition: "An operation that transforms a quantum state. Examples: Hadamard (H), Pauli-X (X), Pauli-Y (Y), Pauli-Z (Z).",
    category: "Operations"
  },
  {
    term: "Measurement",
    definition: "The process of observing a quantum state, which collapses superposition into a definite classical outcome.",
    category: "Operations"
  },
  {
    term: "Entanglement",
    definition: "A quantum correlation between particles where the state of one instantly influences the other, regardless of distance.",
    category: "Advanced"
  },
  {
    term: "Augmented Reality (AR)",
    definition: "Technology that overlays digital information onto the real world, visible through devices like smartphones.",
    category: "XR"
  },
  {
    term: "Virtual Reality (VR)",
    definition: "Fully immersive digital environment that replaces the real world, experienced through headsets.",
    category: "XR"
  },
  {
    term: "WebXR",
    definition: "Web standards for creating AR and VR experiences in browsers without additional apps.",
    category: "XR"
  }
];

const CATEGORIES = ["All", "Basics", "Visualization", "Operations", "Advanced", "XR"];

export default function GlossaryPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredTerms = GLOSSARY_TERMS.filter(term => {
    const matchesSearch = term.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         term.definition.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || term.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold mb-4 text-gradient-hero">Quantum Computing Glossary</h1>
          <p className="text-text-secondary max-w-2xl mx-auto">
            Search and explore key terms in quantum computing. Understanding these concepts will help you master the quantum realm.
          </p>
        </motion.div>

        <div className="mb-6 space-y-4">
          <input
            type="text"
            placeholder="Search terms..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-3 rounded-lg border border-border-subtle bg-card text-text-primary focus:border-quantum-violet focus:outline-none"
          />
          
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === category
                    ? "bg-quantum-violet text-white"
                    : "bg-card border border-border-subtle text-text-secondary hover:border-quantum-violet/50"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <motion.div
          layout
          className="grid gap-4 md:grid-cols-2"
        >
          {filteredTerms.map((term, index) => (
            <motion.div
              key={term.term}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-card p-4 rounded-lg border border-border-subtle hover:border-quantum-violet/30 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-lg font-semibold text-quantum-violet">{term.term}</h3>
                <span className="text-xs px-2 py-1 bg-background-secondary rounded-full text-text-dim">
                  {term.category}
                </span>
              </div>
              <p className="text-text-secondary text-sm leading-relaxed">{term.definition}</p>
            </motion.div>
          ))}
        </motion.div>

        {filteredTerms.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-dim">No terms found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}