"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Car, ChevronRight } from "lucide-react";

interface SplashScreenProps {
  hasValidSession: boolean;
}

export function SplashScreen({ hasValidSession }: SplashScreenProps) {
  const router = useRouter();
  const [progress, setProgress] = useState(0);

  const handleFinish = useCallback(() => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("ds_splash_seen", "true");
    }
    router.replace(hasValidSession ? "/dashboard" : "/login");
  }, [hasValidSession, router]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const seen = sessionStorage.getItem("ds_splash_seen");
      if (seen) {
        handleFinish();
        return;
      }
    }

    const startTime = Date.now();
    const duration = 2000;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed >= duration) {
        clearInterval(interval);
        handleFinish();
      }
    }, 30);

    const handleKeyDown = () => { clearInterval(interval); handleFinish(); };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearInterval(interval);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleFinish]);

  return (
    <div
      onClick={handleFinish}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B2545] text-white cursor-pointer select-none overflow-hidden"
    >
      {/* Tricolor top bar */}
      <div className="absolute top-0 left-0 right-0 flex h-1.5">
        <div className="flex-1 bg-[#0B2545]" />
        <div className="flex-1 bg-[#C81E27]" />
        <div className="flex-1 bg-[#FBBF24]" />
      </div>

      {/* Animated road lines */}
      <div className="absolute inset-0 flex justify-center opacity-10 pointer-events-none">
        <div className="w-2 flex flex-col gap-8 items-center">
          {Array.from({ length: 10 }).map((_, i) => (
            <motion.div
              key={i}
              className="w-2 h-14 bg-white rounded-full"
              initial={{ y: -100, opacity: 0 }}
              animate={{ y: 900, opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.2, ease: "linear" }}
            />
          ))}
        </div>
      </div>

      {/* Glow effects */}
      <div className="absolute w-80 h-80 rounded-full bg-[#FBBF24]/10 blur-3xl top-1/4 left-1/4 pointer-events-none" />
      <div className="absolute w-80 h-80 rounded-full bg-[#C81E27]/10 blur-3xl bottom-1/4 right-1/4 pointer-events-none" />

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-sm">
        {/* Logo Emblem */}
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.1 }}
          className="w-32 h-20 rounded-2xl bg-white/10 border border-white/20 p-2 flex items-center justify-center shadow-2xl shadow-black/40 mb-6 backdrop-blur-xs"
        >
          <img
            src="/logo.png"
            alt="Jay Bhole Logo"
            className="w-full h-full object-contain drop-shadow"
          />
        </motion.div>

        {/* Name */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="space-y-1.5"
        >
          <h1 className="text-4xl sm:text-5xl font-black tracking-[4px] uppercase text-white">
            JAY BHOLE
          </h1>
          <div className="inline-block bg-[#C81E27] text-white text-[11px] font-black tracking-[3px] uppercase px-4 py-1 rounded">
            MOTOR DRIVING SCHOOL
          </div>
          <p className="text-white/50 text-xs mt-2 font-medium tracking-wide italic">
            Safe Driving for a Better Tomorrow
          </p>
        </motion.div>

        {/* Progress Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="w-56 mt-8 space-y-2"
        >
          <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] rounded-full transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-white/40 font-medium px-0.5">
            <span>Loading...</span>
            <span>{progress}%</span>
          </div>
        </motion.div>

        {/* Skip hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ delay: 1 }}
          className="mt-8 flex items-center gap-1 text-[11px] text-white/50"
        >
          <span>Click anywhere to skip</span>
          <ChevronRight className="w-3 h-3" />
        </motion.div>
      </div>

      {/* Tricolor bottom bar */}
      <div className="absolute bottom-0 left-0 right-0 flex h-1.5">
        <div className="flex-1 bg-[#FBBF24]" />
        <div className="flex-1 bg-[#C81E27]" />
        <div className="flex-1 bg-[#0B2545]" />
      </div>
    </div>
  );
}
