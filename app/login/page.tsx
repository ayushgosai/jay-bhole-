"use client";

import { useState, useTransition, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, User, Eye, EyeOff, AlertCircle, ArrowRight, ShieldCheck, Award, Zap } from "lucide-react";
import { loginAction } from "@/lib/actions/auth";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/dashboard";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData();
    formData.append("username", username);
    formData.append("password", password);
    formData.append("rememberMe", String(rememberMe));
    startTransition(async () => {
      const res = await loginAction(formData);
      if (!res.ok) {
        setError(res.error || "Login failed. Please check your credentials.");
      } else {
        router.push(nextUrl);
      }
    });
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden"
      style={{
        background: "radial-gradient(ellipse at 50% 40%, #0B2545 0%, #050E1F 55%, #02050D 100%)",
      }}
    >
      {/* ── Same ambient orbs as splash ── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute w-[500px] h-[500px] rounded-full bg-blue-600/15 blur-[120px] top-1/6 -left-20 animate-pulse" />
        <div className="absolute w-[450px] h-[450px] rounded-full bg-[#FBBF24]/8 blur-[130px] top-1/4 -right-20" />
        <div className="absolute w-[400px] h-[400px] rounded-full bg-rose-600/8 blur-[110px] bottom-10 left-1/3" />
        {/* Perspective road grid */}
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[200vw] h-[45vh] opacity-15"
          style={{
            transform: "perspective(450px) rotateX(72deg) translateY(20%)",
            background:
              "linear-gradient(90deg, rgba(251,191,36,0.1) 1px, transparent 1px), linear-gradient(0deg, rgba(14,165,233,0.1) 1px, transparent 1px)",
            backgroundSize: "60px 40px",
            maskImage: "linear-gradient(to top, black 30%, transparent 100%)",
          }}
        />
      </div>

      {/* ── TOP NEON STRIP — same as splash ── */}
      <div className="fixed top-0 left-0 right-0 flex h-2 z-50 shadow-[0_2px_15px_rgba(251,191,36,0.3)]">
        <div className="flex-1 bg-[#0B2545] shadow-[0_0_10px_#0B2545]" />
        <div className="flex-1 bg-[#C81E27] shadow-[0_0_10px_#C81E27]" />
        <div className="flex-1 bg-[#FBBF24] shadow-[0_0_12px_#FBBF24]" />
      </div>

      {/* ── Govt. Certified pill ── */}
      <div className="relative z-10 mb-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-[11px] font-semibold text-slate-300 shadow-lg tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5 text-[#FBBF24]" />
          <span>GOVT. APPROVED MOTOR DRIVING ACADEMY</span>
        </div>
      </div>

      {/* ── Main Login Card ── */}
      <div
        className="relative z-10 w-full max-w-sm rounded-3xl overflow-hidden"
        style={{
          background: "linear-gradient(145deg, rgba(14,30,55,0.95) 0%, rgba(5,14,31,0.98) 100%)",
          border: "1px solid rgba(251,191,36,0.25)",
          boxShadow: "0 25px 60px rgba(0,0,0,0.8), 0 0 40px rgba(11,37,69,0.5), inset 0 1px 0 rgba(255,255,255,0.06)",
        }}
      >
        {/* Top tricolor stripe */}
        <div className="flex h-1.5">
          <div className="flex-1 bg-[#0B2545]" />
          <div className="flex-1 bg-[#C81E27]" />
          <div className="flex-1 bg-[#FBBF24]" />
        </div>

        {/* Header with Logo Badge */}
        <div className="px-8 pt-8 pb-6 text-center">
          {/* Metallic chassis badge — same as splash */}
          <div
            className="relative w-36 h-24 rounded-2xl mx-auto mb-5 flex items-center justify-center p-2"
            style={{
              background: "linear-gradient(145deg, #1e293b, #0B2545 40%, #030a14 100%)",
              border: "3px solid rgba(251,191,36,0.85)",
              boxShadow: "0 0 30px rgba(251,191,36,0.25), 0 15px 35px rgba(0,0,0,0.7), inset 0 2px 4px rgba(255,255,255,0.15)",
            }}
          >
            {/* Animated halo */}
            <div className="absolute -inset-3 bg-gradient-to-tr from-[#FBBF24]/20 via-blue-500/15 to-[#C81E27]/20 rounded-3xl blur-xl opacity-80 animate-pulse" />
            {/* Corner rivets */}
            <div className="absolute top-1.5 left-2 w-2 h-2 rounded-full bg-[#FBBF24] shadow-[0_0_5px_#FBBF24] z-10" />
            <div className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#FBBF24] shadow-[0_0_5px_#FBBF24] z-10" />
            <div className="absolute bottom-1.5 left-2 w-2 h-2 rounded-full bg-[#FBBF24] shadow-[0_0_5px_#FBBF24] z-10" />
            <div className="absolute bottom-1.5 right-2 w-2 h-2 rounded-full bg-[#FBBF24] shadow-[0_0_5px_#FBBF24] z-10" />
            <img
              src="/logo.png"
              alt="Jay Bhole Motor Driving School Logo"
              className="relative z-10 w-full h-full object-contain filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)]"
            />
          </div>

          <h1
            className="text-2xl font-black tracking-[5px] uppercase leading-none"
            style={{
              background: "linear-gradient(180deg, #FFFFFF 0%, #CBD5E1 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.8))",
            }}
          >
            JAY BHOLE
          </h1>
          <div className="inline-flex items-center gap-1.5 mt-1.5 px-4 py-1 rounded-lg bg-gradient-to-r from-[#C81E27] via-[#b0171f] to-[#C81E27] border border-amber-400/40 shadow-[0_4px_14px_rgba(200,30,39,0.4)]">
            <Award className="w-3 h-3 text-[#FBBF24]" />
            <span className="text-white text-[10px] font-black tracking-[2px] uppercase">
              MOTOR DRIVING SCHOOL
            </span>
          </div>
          <p className="text-white/40 text-[11px] mt-2 italic">
            Safe Driving for a Better Tomorrow
          </p>
        </div>

        {/* Form */}
        <div className="px-8 pb-8">
          <p className="text-center text-[10px] font-bold text-white/30 uppercase tracking-[3px] mb-5">
            Admin Login
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-700/50 text-rose-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-white/50 mb-1.5 tracking-wider uppercase">
                Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  autoComplete="username"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-white/20 focus:outline-none transition-all"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    boxShadow: "inset 0 1px 3px rgba(0,0,0,0.3)",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "rgba(251,191,36,0.5)";
                    e.target.style.boxShadow = "0 0 0 3px rgba(251,191,36,0.08), inset 0 1px 3px rgba(0,0,0,0.3)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "rgba(255,255,255,0.1)";
                    e.target.style.boxShadow = "inset 0 1px 3px rgba(0,0,0,0.3)";
                  }}
                />
                <User className="w-4 h-4 text-white/30 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-white/50 mb-1.5 tracking-wider uppercase">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl text-sm text-white placeholder-white/20 focus:outline-none transition-all"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    boxShadow: "inset 0 1px 3px rgba(0,0,0,0.3)",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "rgba(251,191,36,0.5)";
                    e.target.style.boxShadow = "0 0 0 3px rgba(251,191,36,0.08), inset 0 1px 3px rgba(0,0,0,0.3)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "rgba(255,255,255,0.1)";
                    e.target.style.boxShadow = "inset 0 1px 3px rgba(0,0,0,0.3)";
                  }}
                />
                <Lock className="w-4 h-4 text-white/30 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 cursor-pointer transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-white/20 bg-white/5 text-[#FBBF24] focus:ring-[#FBBF24]/30 cursor-pointer accent-[#FBBF24]"
              />
              <label htmlFor="remember" className="text-xs text-white/40 cursor-pointer select-none">
                Remember me for 30 days
              </label>
            </div>

            <button
              type="submit"
              disabled={isPending || !username || !password}
              className="w-full py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-40 cursor-pointer mt-1"
              style={{
                background: "linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%)",
                color: "#0B2545",
                boxShadow: "0 4px 20px rgba(251,191,36,0.4), 0 1px 0 rgba(255,255,255,0.3) inset",
              }}
            >
              {isPending ? (
                <>
                  <span className="w-4 h-4 border-2 border-[#0B2545]/30 border-t-[#0B2545] rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 fill-current" />
                  Start Engine
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Bottom tricolor strip — inverted like splash bottom */}
        <div className="flex h-1.5">
          <div className="flex-1 bg-[#FBBF24] shadow-[0_0_8px_#FBBF24]" />
          <div className="flex-1 bg-[#C81E27]" />
          <div className="flex-1 bg-[#0B2545]" />
        </div>
      </div>

      {/* Bottom label */}
      <p className="relative z-10 mt-6 text-[10px] text-white/25 tracking-widest uppercase font-mono">
        JAY BHOLE ACADEMY OS v2.0 • SECURE LOGIN
      </p>

      {/* Bottom neon strip */}
      <div className="fixed bottom-0 left-0 right-0 flex h-2 z-50 shadow-[0_-2px_15px_rgba(251,191,36,0.3)]">
        <div className="flex-1 bg-[#FBBF24] shadow-[0_0_12px_#FBBF24]" />
        <div className="flex-1 bg-[#C81E27] shadow-[0_0_10px_#C81E27]" />
        <div className="flex-1 bg-[#0B2545] shadow-[0_0_10px_#0B2545]" />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{ background: "radial-gradient(ellipse at 50% 40%, #0B2545 0%, #050E1F 55%, #02050D 100%)" }}>
        <div className="w-8 h-8 border-2 border-[#FBBF24]/40 border-t-[#FBBF24] rounded-full animate-spin" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
