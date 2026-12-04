"use client";

import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

interface DashboardShellProps {
  children: React.ReactNode;
  adminUsername?: string;
}

export function DashboardShell({
  children,
  adminUsername = "admin",
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div
      className="min-h-screen flex relative overflow-hidden"
      style={{
        background: "radial-gradient(ellipse at 20% 0%, #0B2545 0%, #050E1F 50%, #02050D 100%)",
      }}
    >
      {/* Ambient Glow Orbs — same as splash screen */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute w-[600px] h-[600px] rounded-full bg-blue-600/8 blur-[140px] -top-20 -left-20 animate-pulse" />
        <div className="absolute w-[500px] h-[500px] rounded-full bg-[#FBBF24]/5 blur-[150px] top-1/3 -right-20" />
        <div className="absolute w-[400px] h-[400px] rounded-full bg-rose-600/5 blur-[120px] bottom-0 left-1/3" />
        {/* Subtle perspective grid — same as splash */}
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[200vw] h-[40vh] opacity-10"
          style={{
            transform: "perspective(600px) rotateX(75deg) translateY(30%)",
            background:
              "linear-gradient(90deg, rgba(251,191,36,0.08) 1px, transparent 1px), linear-gradient(0deg, rgba(14,165,233,0.08) 1px, transparent 1px)",
            backgroundSize: "60px 40px",
            maskImage: "linear-gradient(to top, black 0%, transparent 100%)",
          }}
        />
      </div>

      {/* Sidebar navigation */}
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 print:pl-0 print:m-0 relative z-10">
        <Header
          onMenuClick={() => setMobileOpen(true)}
          adminUsername={adminUsername}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto print:p-0 print:m-0 print:max-w-none">
          {children}
        </main>
      </div>
    </div>
  );
}

