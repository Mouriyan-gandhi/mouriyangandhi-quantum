import type { Metadata } from "next";
import "./globals.css";
import Link from 'next/link';

export const metadata: Metadata = {
  title: "QuantumQuest | Learn Quantum Computing Through Play",
  description: "Master quantum computing through story-driven challenges, interactive 3D Bloch sphere simulations, and gamified learning. Built with Qiskit + Next.js.",
};

function BackgroundEffects() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
      {/* Base gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(0,255,170,0.08),transparent)]" />
      
      {/* Floating orbs */}
      <div className="absolute w-[600px] h-[600px] rounded-full opacity-30 -top-40 -left-40 animate-float-blob"
           style={{ background: 'radial-gradient(circle, rgba(0,255,170,0.12), transparent 70%)' }} />
      <div className="absolute w-[500px] h-[500px] rounded-full opacity-25 -bottom-32 -right-32 animate-float-blob"
           style={{ background: 'radial-gradient(circle, rgba(0,180,255,0.12), transparent 70%)', animationDelay: '-8s' }} />
      <div className="absolute w-[350px] h-[350px] rounded-full opacity-20 top-1/3 left-1/2 animate-float-blob"
           style={{ background: 'radial-gradient(circle, rgba(255,60,142,0.1), transparent 70%)', animationDelay: '-16s' }} />
      
      {/* Grid overlay */}
      <div className="absolute inset-0 quantum-grid-bg opacity-50" />
    </div>
  );
}

function Navigation() {
  const links = [
    { href: '/quest', label: '🗺️ Quest', color: 'text-quantum-green' },
    { href: '/playground', label: '🔧 Sandbox', color: 'text-quantum-violet' },
    { href: '/simulations/bell-state', label: 'Bell State', color: 'text-quantum-pink' },
    { href: '/simulations/teleportation', label: 'Teleport', color: 'text-quantum-amber' },
    { href: '/simulations/grover', label: "Grover's", color: 'text-quantum-green' },
    { href: '/simulations/qft', label: 'QFT', color: 'text-quantum-blue' },
  ];

  return (
    <nav className="w-full fixed top-0 z-50 border-b border-border-subtle bg-void/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-lg bg-quantum-green/10 border border-quantum-green/20 flex items-center justify-center group-hover:bg-quantum-green/20 transition-all duration-300 group-hover:shadow-[0_0_15px_rgba(0,255,170,0.2)]">
            <span className="font-mono font-bold text-quantum-green text-sm">Q</span>
          </div>
          <span className="font-mono font-bold text-lg tracking-tight">
            Quantum<span className="text-quantum-green">Quest</span>
          </span>
        </Link>
        
        <div className="flex items-center gap-1">
          {links.map((link) => (
            <Link 
              key={link.href} 
              href={link.href} 
              className="nav-link px-4 py-2 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors duration-300"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap" rel="stylesheet" />
      </head>
      <body className="grain-overlay antialiased min-h-screen flex flex-col pt-[72px]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        <BackgroundEffects />
        <Navigation />
        <main className="flex-grow w-full max-w-7xl mx-auto px-6 py-10">
          {children}
        </main>
        
        {/* Footer */}
        <footer className="w-full border-t border-border-subtle py-6 px-6">
          <div className="max-w-7xl mx-auto flex justify-between items-center text-text-dim text-xs font-mono">
            <span>Built with Qiskit + Next.js</span>
            <span>QuantumQuest v3.0</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
