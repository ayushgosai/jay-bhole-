"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { Compass, Gauge, Zap, ChevronRight, ShieldCheck, Award } from "lucide-react";

export function AppSplashScreen() {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const [progress, setProgress] = useState(0);
  const [speedVal, setSpeedVal] = useState(0);
  const [statusText, setStatusText] = useState("STARTING JAY BHOLE ENGINE...");
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const dismiss = useCallback(() => {
    setFadeOut(true);
    setTimeout(() => {
      setVisible(false);
    }, 550);
  }, []);

  // Smooth realistic progress ramp-up (~1.8s)
  useEffect(() => {
    const startTime = Date.now();
    const duration = 1850;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(pct);
      setSpeedVal(Math.floor((pct / 100) * 120));

      if (pct < 25) {
        setStatusText("CHECKING IGNITION & 3D CALIBRATION...");
      } else if (pct < 55) {
        setStatusText("SYNCING STUDENT & PAYMENT MATRIX...");
      } else if (pct < 85) {
        setStatusText("ENGAGING TRANSMISSION & ROAD SENSORS...");
      } else if (pct < 100) {
        setStatusText("READY FOR DRIVE! WELCOME ADMIN...");
      }

      if (elapsed >= duration) {
        clearInterval(interval);
        dismiss();
      }
    }, 28);

    const onKey = () => {
      clearInterval(interval);
      dismiss();
    };

    window.addEventListener("keydown", onKey);

    return () => {
      clearInterval(interval);
      window.removeEventListener("keydown", onKey);
    };
  }, [dismiss]);

  // 3D Parallax Tilt Effect on Mouse Move
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setMousePos({ x, y });
  };

  if (!visible) return null;

  const tiltStyle = {
    transform: `perspective(1000px) rotateY(${mousePos.x * 12}deg) rotateX(${-mousePos.y * 12}deg) translateZ(20px)`,
    transition: "transform 0.15s cubic-bezier(0.2, 0, 0.2, 1)",
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onClick={dismiss}
      id="app-splash-screen"
      className={`fixed inset-0 z-[9999999] flex flex-col items-center justify-between bg-[#040814] text-white cursor-pointer select-none overflow-hidden transition-all duration-500 print:hidden ${
        fadeOut ? "opacity-0 scale-105 pointer-events-none filter blur-xs" : "opacity-100 scale-100"
      }`}
      style={{
        background: "radial-gradient(ellipse at 50% 40%, #0B2545 0%, #050E1F 55%, #02050D 100%)",
      }}
    >
      {/* ── TOP TRICOLOR 3D NEON STRIP ── */}
      <div className="w-full flex h-2 shadow-[0_2px_15px_rgba(251,191,36,0.3)] z-20 shrink-0">
        <div className="flex-1 bg-[#0B2545] shadow-[0_0_12px_#0B2545]" />
        <div className="flex-1 bg-[#C81E27] shadow-[0_0_12px_#C81E27]" />
        <div className="flex-1 bg-[#FBBF24] shadow-[0_0_14px_#FBBF24]" />
      </div>

      {/* ── 3D AMBIENT BACKGROUND EFFECTS ── */}
      {/* 3D Perspective Road Horizon Grid */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-25">
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[200vw] h-[65vh]"
          style={{
            transform: "perspective(450px) rotateX(72deg) translateY(20%)",
            background:
              "linear-gradient(90deg, rgba(251,191,36,0.1) 1px, transparent 1px), linear-gradient(0deg, rgba(14,165,233,0.12) 1px, transparent 1px)",
            backgroundSize: "60px 40px",
            maskImage: "linear-gradient(to top, black 30%, transparent 100%)",
          }}
        />
        {/* Animated Moving Road Centerline */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-64 bg-gradient-to-t from-[#FBBF24] via-[#FBBF24]/50 to-transparent animate-pulse" />
      </div>

      {/* Glowing Ambient Orbs */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-blue-600/15 blur-[120px] top-1/6 -left-20 pointer-events-none animate-pulse" />
      <div className="absolute w-[450px] h-[450px] rounded-full bg-[#FBBF24]/10 blur-[130px] top-1/4 -right-20 pointer-events-none" />
      <div className="absolute w-[400px] h-[400px] rounded-full bg-rose-600/10 blur-[110px] bottom-10 left-1/3 pointer-events-none" />

      {/* Top Pill - Certified Driving Academy */}
      <div className="pt-6 relative z-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-[11px] font-semibold text-slate-300 shadow-lg tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5 text-[#FBBF24]" />
          <span>GOVT. APPROVED MOTOR DRIVING ACADEMY</span>
        </div>
      </div>

      {/* ── 3D CENTER STAGE: EMBLEM + BRAND + TACHOMETER ── */}
      <div
        className="relative z-10 flex flex-col items-center text-center px-4 max-w-lg my-auto"
        style={tiltStyle}
      >
        {/* 3D FLOATING BRAND EMBLEM */}
        <div className="relative mb-6 group">
          {/* Radial Light Halo */}
          <div className="absolute -inset-6 bg-gradient-to-tr from-[#FBBF24]/35 via-blue-500/25 to-[#C81E27]/30 rounded-full blur-2xl opacity-90 animate-pulse" />

          {/* 3D Chassis Ring Container */}
          <div
            className="relative w-48 sm:w-56 h-28 sm:h-34 rounded-3xl flex items-center justify-center p-3 shadow-[0_25px_60px_rgba(0,0,0,0.85),inset_0_2px_4px_rgba(255,255,255,0.4),inset_0_-3px_8px_rgba(0,0,0,0.8)] backdrop-blur-md transition-transform duration-300 group-hover:scale-105"
            style={{
              background: "linear-gradient(145deg, rgba(30, 41, 59, 0.85), rgba(11, 37, 69, 0.9) 50%, rgba(3, 10, 20, 0.95) 100%)",
              border: "3px solid rgba(251, 191, 36, 0.85)",
            }}
          >
            {/* Corner Golden Rivets */}
            <div className="absolute top-2 left-3 w-2 h-2 rounded-full bg-[#FBBF24] shadow-[0_0_6px_#FBBF24]" />
            <div className="absolute top-2 right-3 w-2 h-2 rounded-full bg-[#FBBF24] shadow-[0_0_6px_#FBBF24]" />
            <div className="absolute bottom-2 left-3 w-2 h-2 rounded-full bg-[#FBBF24] shadow-[0_0_6px_#FBBF24]" />
            <div className="absolute bottom-2 right-3 w-2 h-2 rounded-full bg-[#FBBF24] shadow-[0_0_6px_#FBBF24]" />

            {/* Official Logo Image */}
            <img
              src="/logo.png"
              alt="Jay Bhole Motor Driving School Emblem"
              className="w-full h-full object-contain filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.8)]"
            />
          </div>
        </div>

        {/* ── 3D METALLIC BRAND TITLE ── */}
        <div className="space-y-2">
          <h1
            className="text-4xl sm:text-5xl md:text-6xl font-black tracking-[6px] uppercase leading-none"
            style={{
              background: "linear-gradient(180deg, #FFFFFF 0%, #E2E8F0 50%, #94A3B8 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.8)) drop-shadow(0 0 25px rgba(251,191,36,0.3))",
            }}
          >
            JAY BHOLE
          </h1>

          {/* 3D Red & Gold Sub-Badge */}
          <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-lg bg-gradient-to-r from-[#C81E27] via-[#b0171f] to-[#C81E27] border border-amber-400/50 shadow-[0_4px_20px_rgba(200,30,39,0.5),inset_0_1px_1px_rgba(255,255,255,0.4)]">
            <Award className="w-3.5 h-3.5 text-[#FBBF24]" />
            <span className="text-white text-xs sm:text-sm font-black tracking-[3px] uppercase">
              MOTOR DRIVING SCHOOL
            </span>
          </div>

          <p className="text-slate-300/80 text-xs sm:text-sm font-medium tracking-wide mt-1.5 italic">
            Safe Driving for a Better Tomorrow
          </p>
        </div>

        {/* ── DIGITAL 3D SPEEDOMETER HUD & PROGRESS ── */}
        <div className="w-full max-w-xs mt-7 p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl shadow-2xl space-y-3">
          {/* Top HUD: Speedometer Digits & Status */}
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-amber-400 font-mono font-bold">
              <Gauge className="w-4 h-4 text-[#FBBF24]" />
              <span className="text-base sm:text-lg font-black">{speedVal}</span>
              <span className="text-[10px] text-slate-400">KM/H</span>
            </div>

            <div className="flex items-center gap-1 text-emerald-400 font-mono text-[11px] font-bold">
              <Zap className="w-3 h-3 fill-current" />
              <span>{progress}% READY</span>
            </div>
          </div>

          {/* 3D Glowing Neon Progress Bar */}
          <div className="relative h-2 w-full bg-slate-900/80 rounded-full overflow-hidden p-0.5 border border-white/15 shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-[#0B2545] via-[#FBBF24] to-emerald-400 rounded-full transition-all duration-75 relative shadow-[0_0_12px_#FBBF24]"
              style={{ width: `${progress}%` }}
            >
              {/* Leading Sparkle Head */}
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white shadow-[0_0_8px_#ffffff]" />
            </div>
          </div>

          {/* Dynamic Diagnostic Text */}
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 text-center truncate">
            {statusText}
          </div>
        </div>

        {/* Skip Prompt */}
        <div className="mt-4 flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer">
          <span>Click anywhere to start immediately</span>
          <ChevronRight className="w-3.5 h-3.5 text-[#FBBF24] animate-bounce-x" />
        </div>
      </div>

      {/* ── BOTTOM TRICOLOR 3D NEON STRIP ── */}
      <div className="w-full pb-3 flex flex-col items-center gap-2 z-20 shrink-0">
        <p className="text-[10px] text-slate-400 tracking-widest uppercase font-mono">
          JAY BHOLE ACADEMY OS v2.0 • NEXT.JS 16
        </p>

        <div className="w-full flex h-2 shadow-[0_-2px_15px_rgba(251,191,36,0.3)]">
          <div className="flex-1 bg-[#FBBF24] shadow-[0_0_14px_#FBBF24]" />
          <div className="flex-1 bg-[#C81E27] shadow-[0_0_12px_#C81E27]" />
          <div className="flex-1 bg-[#0B2545] shadow-[0_0_12px_#0B2545]" />
        </div>
      </div>
    </div>
  );
}
