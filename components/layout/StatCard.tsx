import React from "react";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  variant?: "blue" | "emerald" | "amber" | "purple" | "rose";
}

const variantMap = {
  blue: {
    glow: "rgba(59,130,246,0.15)",
    iconBg: "rgba(59,130,246,0.12)",
    iconBorder: "rgba(59,130,246,0.2)",
    iconColor: "#60A5FA",
    accent: "#3B82F6",
  },
  emerald: {
    glow: "rgba(16,185,129,0.15)",
    iconBg: "rgba(16,185,129,0.12)",
    iconBorder: "rgba(16,185,129,0.2)",
    iconColor: "#34D399",
    accent: "#10B981",
  },
  amber: {
    glow: "rgba(251,191,36,0.15)",
    iconBg: "rgba(251,191,36,0.1)",
    iconBorder: "rgba(251,191,36,0.2)",
    iconColor: "#FBBF24",
    accent: "#F59E0B",
  },
  purple: {
    glow: "rgba(168,85,247,0.15)",
    iconBg: "rgba(168,85,247,0.12)",
    iconBorder: "rgba(168,85,247,0.2)",
    iconColor: "#C084FC",
    accent: "#A855F7",
  },
  rose: {
    glow: "rgba(244,63,94,0.15)",
    iconBg: "rgba(244,63,94,0.1)",
    iconBorder: "rgba(244,63,94,0.2)",
    iconColor: "#FB7185",
    accent: "#F43F5E",
  },
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = "blue",
}: StatCardProps) {
  const v = variantMap[variant];

  return (
    <div
      className="relative p-5 rounded-2xl overflow-hidden flex items-start justify-between transition-all hover:scale-[1.01]"
      style={{
        background: "linear-gradient(145deg, rgba(14,30,55,0.92), rgba(5,14,31,0.96))",
        border: `1px solid rgba(255,255,255,0.08)`,
        boxShadow: `0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.03)`,
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = `0 12px 40px rgba(0,0,0,0.5), 0 0 20px ${v.glow}`;
        (e.currentTarget as HTMLElement).style.borderColor = v.iconBorder;
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.03)`;
        (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)";
      }}
    >
      {/* Ambient glow */}
      <div
        className="absolute top-0 right-0 w-24 h-24 rounded-full pointer-events-none"
        style={{ background: v.glow, filter: "blur(20px)", transform: "translate(30%, -30%)" }}
      />

      <div className="space-y-1.5 z-10">
        <p className="text-[10px] font-bold uppercase tracking-[2px] text-white/35">
          {title}
        </p>
        <p
          className="text-2xl sm:text-3xl font-extrabold tracking-tight"
          style={{ color: "white" }}
        >
          {value}
        </p>
        {subtitle && (
          <p className="text-xs text-white/35 font-medium">{subtitle}</p>
        )}
      </div>

      <div
        className="p-2.5 rounded-xl z-10 shrink-0"
        style={{
          background: v.iconBg,
          border: `1px solid ${v.iconBorder}`,
          boxShadow: `0 4px 12px ${v.glow}`,
        }}
      >
        <Icon className="w-5 h-5" style={{ color: v.iconColor }} />
      </div>

      {/* Bottom accent line */}
      <div
        className="absolute bottom-0 left-0 h-0.5 w-full"
        style={{ background: `linear-gradient(90deg, ${v.accent}40, transparent)` }}
      />
    </div>
  );
}
