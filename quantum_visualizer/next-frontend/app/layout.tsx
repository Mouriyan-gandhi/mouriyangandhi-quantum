// Server Component — do NOT add "use client" here
import React from 'react';
import "./globals.css";
import Script from 'next/script';
import ClientLayoutShell from '@/components/ClientLayoutShell';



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
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap"
          rel="stylesheet"
        />
        <title>QuantumQuest | Master the Quantum Realm</title>
        {/* MediaPipe — loaded via next/script outside the React tree */}
        <Script src="https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js" strategy="beforeInteractive" />
        <Script src="https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js" strategy="beforeInteractive" />
      </head>
      <body className="grain-overlay antialiased min-h-screen flex flex-col" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        {/* ClientLayoutShell owns navigation, gesture controller, background — all client-side state */}
        <ClientLayoutShell>{children}</ClientLayoutShell>
      </body>
    </html>
  );
}
