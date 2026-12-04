"use client";

import { useTransition } from "react";
import { Menu, LogOut, ShieldCheck } from "lucide-react";
import { logoutAction } from "@/lib/actions/auth";

interface HeaderProps {
  onMenuClick: () => void;
  adminUsername?: string;
}

export function Header({ onMenuClick, adminUsername = "admin" }: HeaderProps) {
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      await logoutAction();
    });
  };

  return (
    <>
      {/* ── TOP NEON TRICOLOR STRIP — same as splash screen ── */}
      <div className="no-print print:hidden w-full flex h-1.5 shrink-0 shadow-[0_2px_12px_rgba(251,191,36,0.25)] z-40">
        <div className="flex-1 bg-[#0B2545] shadow-[0_0_8px_#0B2545]" />
        <div className="flex-1 bg-[#C81E27] shadow-[0_0_8px_#C81E27]" />
        <div className="flex-1 bg-[#FBBF24] shadow-[0_0_10px_#FBBF24]" />
      </div>

      <header className="print:hidden no-print sticky top-0 z-30 h-16 backdrop-blur-xl border-b px-4 sm:px-6 flex items-center justify-between"
        style={{
          background: "linear-gradient(90deg, rgba(11,37,69,0.97) 0%, rgba(10,25,41,0.97) 100%)",
          borderBottomColor: "rgba(251,191,36,0.15)",
          boxShadow: "0 4px 24px rgba(0,0,0,0.5), 0 1px 0 rgba(251,191,36,0.1)",
        }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            type="button"
            className="lg:hidden p-2 rounded-xl text-white/70 hover:bg-white/10 hover:text-white transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Mobile brand — same badge style as splash */}
          <div className="flex items-center gap-2.5 lg:hidden">
            <div
              className="w-10 h-8 rounded-lg p-0.5 flex items-center justify-center shrink-0 shadow-lg"
              style={{
                background: "linear-gradient(145deg, #1e293b, #0B2545 40%, #030a14 100%)",
                border: "2px solid rgba(251,191,36,0.7)",
              }}
            >
              <img src="/logo.png" alt="Jay Bhole Logo" className="w-full h-full object-contain drop-shadow" />
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-widest text-white uppercase leading-none block">
                JAY BHOLE
              </span>
              <span className="text-[9px] text-[#FBBF24] font-bold tracking-wider uppercase">
                Motor Driving School
              </span>
            </div>
          </div>

          {/* Desktop brand — premium badge */}
          <div className="hidden lg:flex items-center gap-3">
            <div
              className="relative w-14 h-10 rounded-xl p-1 flex items-center justify-center shrink-0 shadow-lg overflow-hidden"
              style={{
                background: "linear-gradient(145deg, #1e293b, #0B2545 40%, #030a14 100%)",
                border: "2px solid rgba(251,191,36,0.75)",
                boxShadow: "0 0 16px rgba(251,191,36,0.2), 0 4px 12px rgba(0,0,0,0.6)",
              }}
            >
              {/* Golden corner rivets */}
              <div className="absolute top-0.5 left-0.5 w-1.5 h-1.5 rounded-full bg-[#FBBF24] shadow-[0_0_4px_#FBBF24]" />
              <div className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-[#FBBF24] shadow-[0_0_4px_#FBBF24]" />
              <div className="absolute bottom-0.5 left-0.5 w-1.5 h-1.5 rounded-full bg-[#FBBF24] shadow-[0_0_4px_#FBBF24]" />
              <div className="absolute bottom-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-[#FBBF24] shadow-[0_0_4px_#FBBF24]" />
              <img src="/logo.png" alt="Jay Bhole Logo" className="w-full h-full object-contain filter drop-shadow" />
            </div>
            <div>
              <h1 className="font-extrabold text-base tracking-[3px] text-white uppercase leading-none">
                JAY BHOLE
              </h1>
              <p className="text-[10px] text-[#FBBF24] font-bold tracking-wider uppercase mt-0.5">
                Motor Driving School
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Admin Badge — splash style */}
          <div className="flex items-center gap-2 pl-3 border-l border-white/10">
            <div
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border"
              style={{
                background: "rgba(255,255,255,0.04)",
                borderColor: "rgba(251,191,36,0.2)",
              }}
            >
              <div className="w-6 h-6 rounded-lg bg-[#FBBF24] text-[#0B2545] flex items-center justify-center shadow-sm">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-semibold text-white/90 capitalize">
                {adminUsername}
              </span>
            </div>

            <button
              onClick={handleLogout}
              disabled={isPending}
              type="button"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition-colors border border-transparent hover:border-rose-800/50 cursor-pointer"
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
