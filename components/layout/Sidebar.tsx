"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  CalendarCheck,
  Settings,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Students", href: "/students", icon: Users },
  { label: "Register Student", href: "/students/new", icon: UserPlus },
  { label: "Attendance", href: "/attendance", icon: CalendarCheck },
  { label: "Settings", href: "/settings", icon: Settings },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ mobileOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    if (href === "/students") return pathname === "/students";
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden print:hidden no-print"
        />
      )}

      <aside
        className={cn(
          "fixed top-0 left-0 bottom-0 z-50 w-64 flex flex-col transition-transform duration-300 ease-in-out print:hidden no-print",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
        style={{
          background: "linear-gradient(180deg, #0B2545 0%, #071929 60%, #020810 100%)",
          borderRight: "1px solid rgba(251,191,36,0.12)",
          boxShadow: "4px 0 40px rgba(0,0,0,0.6)",
        }}
      >
        {/* ── TOP NEON STRIP — same as splash ── */}
        <div className="w-full flex h-1.5 shrink-0 shadow-[0_2px_12px_rgba(251,191,36,0.2)]">
          <div className="flex-1 bg-[#0B2545]" />
          <div className="flex-1 bg-[#C81E27] shadow-[0_0_6px_#C81E27]" />
          <div className="flex-1 bg-[#FBBF24] shadow-[0_0_8px_#FBBF24]" />
        </div>

        {/* Brand Header — metallic chassis badge like splash */}
        <div className="px-5 pt-5 pb-5 border-b border-white/8">
          <div className="flex items-center gap-3">
            {/* Metallic badge container with rivets */}
            <div
              className="relative w-16 h-11 rounded-xl flex items-center justify-center p-1 shrink-0"
              style={{
                background: "linear-gradient(145deg, #1e293b, #0B2545 40%, #030a14 100%)",
                border: "2px solid rgba(251,191,36,0.8)",
                boxShadow: "0 0 14px rgba(251,191,36,0.2), 0 4px 12px rgba(0,0,0,0.6)",
              }}
            >
              {/* Corner rivets */}
              <div className="absolute top-0.5 left-0.5 w-1.5 h-1.5 rounded-full bg-[#FBBF24] shadow-[0_0_3px_#FBBF24]" />
              <div className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-[#FBBF24] shadow-[0_0_3px_#FBBF24]" />
              <div className="absolute bottom-0.5 left-0.5 w-1.5 h-1.5 rounded-full bg-[#FBBF24] shadow-[0_0_3px_#FBBF24]" />
              <div className="absolute bottom-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-[#FBBF24] shadow-[0_0_3px_#FBBF24]" />
              <img
                src="/logo.png"
                alt="Jay Bhole Logo"
                className="w-full h-full object-contain filter drop-shadow"
              />
            </div>
            <div>
              <p className="font-black text-sm tracking-widest text-white uppercase leading-tight">
                JAY BHOLE
              </p>
              <p className="text-[9px] text-[#FBBF24] font-bold tracking-[2px] uppercase mt-0.5">
                Motor Driving School
              </p>
            </div>
          </div>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 py-5 px-3 space-y-1 overflow-y-auto">
          <p className="px-3 pb-3 text-[9px] font-bold tracking-[3px] text-white/25 uppercase">
            Navigation
          </p>
          {navItems.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group",
                  active
                    ? "text-[#0B2545] shadow-[0_0_14px_rgba(251,191,36,0.35)]"
                    : "text-white/65 hover:bg-white/8 hover:text-white"
                )}
                style={active ? {
                  background: "linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%)",
                  boxShadow: "0 4px 14px rgba(251,191,36,0.3)",
                } : {}}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "w-4 h-4 transition-transform duration-200 group-hover:scale-110",
                      active ? "text-[#0B2545]" : "text-white/40 group-hover:text-[#FBBF24]"
                    )}
                  />
                  <span>{item.label}</span>
                </div>
                {active && <ChevronRight className="w-3.5 h-3.5 text-[#0B2545]/60" />}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/8">
          {/* Bottom tricolor strip — inverted like splash bottom */}
          <div className="flex h-0.5 rounded-full overflow-hidden mb-3 opacity-50">
            <div className="flex-1 bg-[#FBBF24]" />
            <div className="flex-1 bg-[#C81E27]" />
            <div className="flex-1 bg-[#0B2545]" />
          </div>
          <div className="flex items-center justify-between text-[10px] text-white/25">
            <span>v1.0</span>
            <span className="flex items-center gap-1.5 text-emerald-400/70 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399] animate-pulse" />
              Online
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
