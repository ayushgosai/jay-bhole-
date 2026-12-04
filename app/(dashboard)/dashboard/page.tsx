import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { startOfDay } from "@/lib/utils/dates";
import { formatINR } from "@/lib/utils/currency";
import { formatDate } from "@/lib/utils/dates";
import { StatCard } from "@/components/layout/StatCard";
import {
  Users,
  CalendarCheck,
  CreditCard,
  AlertCircle,
  UserPlus,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Receipt,
  Award,
} from "lucide-react";

export default async function DashboardPage() {
  const today = startOfDay(new Date());

  // Parallel database queries for fast load
  const [
    totalStudentsCount,
    activeStudentsCount,
    allStudents,
    allPayments,
    todayAttendanceCount,
    recentStudents,
    recentPayments,
  ] = await Promise.all([
    prisma.student.count(),
    prisma.student.count({ where: { status: "ONGOING" } }),
    prisma.student.findMany({ select: { totalFee: true } }),
    prisma.payment.findMany({ select: { amount: true, paidAt: true } }),
    prisma.attendance.count({
      where: {
        date: today,
        status: { in: ["PRESENT", "ABSENT", "HOLIDAY"] },
      },
    }),
    prisma.student.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { payments: true },
    }),
    prisma.payment.findMany({
      orderBy: { paidAt: "desc" },
      take: 5,
      include: { student: { select: { fullName: true, mobile: true } } },
    }),
  ]);

  // Aggregate metrics
  const totalBilled = allStudents.reduce((sum, s) => sum + s.totalFee, 0);
  const totalCollected = allPayments.reduce((sum, p) => sum + p.amount, 0);
  const pendingDues = Math.max(0, totalBilled - totalCollected);

  // Month collections
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const thisMonthCollected = allPayments
    .filter((p) => {
      const d = new Date(p.paidAt);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">

      {/* ── TOP BANNER — splash screen style metallic card ── */}
      <div
        className="relative overflow-hidden rounded-3xl p-6 sm:p-8 text-white"
        style={{
          background: "linear-gradient(135deg, #0B2545 0%, #0d3060 40%, #162b52 100%)",
          border: "1px solid rgba(251,191,36,0.2)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(11,37,69,0.4), inset 0 1px 0 rgba(255,255,255,0.06)",
        }}
      >
        {/* Tricolor top strip — just like splash */}
        <div className="absolute top-0 left-0 right-0 flex h-1.5">
          <div className="flex-1 bg-[#0B2545]" />
          <div className="flex-1 bg-[#C81E27] shadow-[0_0_8px_#C81E27]" />
          <div className="flex-1 bg-[#FBBF24] shadow-[0_0_10px_#FBBF24]" />
        </div>

        {/* Background ambient glow */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute w-64 h-64 rounded-full bg-blue-500/10 blur-3xl -top-10 -right-10" />
          <div className="absolute w-48 h-48 rounded-full bg-[#FBBF24]/8 blur-2xl bottom-0 left-20" />
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-5">
            {/* Metallic logo badge — same as splash screen */}
            <div
              className="relative w-20 h-14 rounded-2xl flex items-center justify-center p-1.5 shrink-0"
              style={{
                background: "linear-gradient(145deg, #1e293b, #0B2545 40%, #030a14 100%)",
                border: "2.5px solid rgba(251,191,36,0.85)",
                boxShadow: "0 0 20px rgba(251,191,36,0.2), 0 8px 20px rgba(0,0,0,0.6), inset 0 1px 3px rgba(255,255,255,0.15)",
              }}
            >
              {/* Corner rivets */}
              <div className="absolute top-1 left-1.5 w-1.5 h-1.5 rounded-full bg-[#FBBF24] shadow-[0_0_4px_#FBBF24]" />
              <div className="absolute top-1 right-1.5 w-1.5 h-1.5 rounded-full bg-[#FBBF24] shadow-[0_0_4px_#FBBF24]" />
              <div className="absolute bottom-1 left-1.5 w-1.5 h-1.5 rounded-full bg-[#FBBF24] shadow-[0_0_4px_#FBBF24]" />
              <div className="absolute bottom-1 right-1.5 w-1.5 h-1.5 rounded-full bg-[#FBBF24] shadow-[0_0_4px_#FBBF24]" />
              <img
                src="/logo.png"
                alt="Jay Bhole Logo"
                className="w-full h-full object-contain filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)]"
              />
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FBBF24] shadow-[0_0_10px_rgba(251,191,36,0.3)]">
                <Award className="w-3 h-3 text-[#0B2545]" />
                <span className="text-[10px] font-black text-[#0B2545] uppercase tracking-wider">
                  Jay Bhole Motor Driving School
                </span>
              </div>
              <h2
                className="text-2xl sm:text-3xl font-extrabold tracking-tight"
                style={{
                  background: "linear-gradient(180deg, #FFFFFF 0%, #CBD5E1 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Driving School Dashboard
              </h2>
              <p className="text-blue-200/60 text-xs sm:text-sm max-w-xl">
                Track student registrations, installment dues, and mark daily attendance effortlessly.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 sm:self-center">
            <Link
              href="/students/new"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm shadow-lg transition-all cursor-pointer"
              style={{
                background: "linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%)",
                color: "#0B2545",
                boxShadow: "0 4px 14px rgba(251,191,36,0.35)",
              }}
            >
              <UserPlus className="w-4 h-4" />
              <span>New Student</span>
            </Link>

            <Link
              href="/attendance"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm border transition-all cursor-pointer hover:bg-white/10"
              style={{
                background: "rgba(255,255,255,0.06)",
                borderColor: "rgba(255,255,255,0.15)",
                color: "white",
              }}
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Mark Today</span>
            </Link>
          </div>
        </div>

        {/* Bottom tricolor strip */}
        <div className="absolute bottom-0 left-0 right-0 flex h-1">
          <div className="flex-1 bg-[#FBBF24] opacity-50" />
          <div className="flex-1 bg-[#C81E27] opacity-50" />
          <div className="flex-1 bg-[#0B2545] opacity-50" />
        </div>
      </div>

      {/* 4 Core Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Total Students"
          value={totalStudentsCount}
          subtitle={`${activeStudentsCount} Ongoing Courses`}
          icon={Users}
          variant="blue"
        />
        <StatCard
          title="Today's Attendance"
          value={`${todayAttendanceCount} Marked`}
          subtitle="Classes tracked today"
          icon={CheckCircle2}
          variant="purple"
        />
        <StatCard
          title="Pending Dues"
          value={formatINR(pendingDues)}
          subtitle="Outstanding balances"
          icon={AlertCircle}
          variant="amber"
        />
        <StatCard
          title="This Month Collected"
          value={formatINR(thisMonthCollected)}
          subtitle={`Total revenue: ${formatINR(totalCollected)}`}
          icon={CreditCard}
          variant="emerald"
        />
      </div>

      {/* Two Column Grid: Recent Registrations & Recent Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Registrations — glassmorphic splash style */}
        <div
          className="rounded-2xl p-6"
          style={{
            background: "linear-gradient(145deg, rgba(14,30,55,0.9), rgba(5,14,31,0.95))",
            border: "1px solid rgba(251,191,36,0.12)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
          }}
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-[#FBBF24]" />
                Recent Registrations
              </h3>
              <p className="text-xs text-white/35 mt-0.5">Latest students admitted to academy</p>
            </div>
            <Link
              href="/students"
              className="text-xs font-bold text-[#FBBF24] hover:text-amber-300 flex items-center gap-1 transition-colors"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-1">
            {recentStudents.length === 0 ? (
              <p className="py-6 text-center text-sm text-white/30">
                No students registered yet.
              </p>
            ) : (
              recentStudents.map((s) => {
                const paid = s.payments.reduce((sum, p) => sum + p.amount, 0);
                const balance = Math.max(0, s.totalFee - paid);
                return (
                  <Link
                    key={s.id}
                    href={`/students/${s.id}`}
                    className="py-3 flex items-center justify-between rounded-xl px-3 transition-all group"
                    style={{ background: "transparent" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.04)")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-white/90 group-hover:text-[#FBBF24] transition-colors">
                        {s.fullName}
                      </p>
                      <p className="text-xs text-white/35 font-mono">
                        {s.mobile} • {s.courseDays === "TWENTYONE_DAYS" ? "21 Days" : "10 Days"} ({s.timeSlot})
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-white/80 font-mono">{formatINR(s.totalFee)}</p>
                      <span
                        className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          balance === 0
                            ? "bg-emerald-950/80 text-emerald-300 border border-emerald-700/40"
                            : "bg-amber-950/80 text-amber-300 border border-amber-700/40"
                        }`}
                      >
                        {balance === 0 ? "Paid" : `Due ${formatINR(balance)}`}
                      </span>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>

        {/* Recent Payments — glassmorphic splash style */}
        <div
          className="rounded-2xl p-6"
          style={{
            background: "linear-gradient(145deg, rgba(14,30,55,0.9), rgba(5,14,31,0.95))",
            border: "1px solid rgba(251,191,36,0.12)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
          }}
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-400" />
                Recent Payments
              </h3>
              <p className="text-xs text-white/35 mt-0.5">Installment fees received</p>
            </div>
            <span className="text-xs font-semibold text-white/30">Last 5 transactions</span>
          </div>

          <div className="space-y-1">
            {recentPayments.length === 0 ? (
              <p className="py-6 text-center text-sm text-white/30">
                No payments recorded yet.
              </p>
            ) : (
              recentPayments.map((p) => (
                <div
                  key={p.id}
                  className="py-3 flex items-center justify-between rounded-xl px-3 transition-all hover:bg-white/4"
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-white/90">{p.student.fullName}</p>
                    <p className="text-xs text-white/35 font-mono">
                      {p.receiptNo} • {p.method} • {formatDate(p.paidAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-emerald-400 font-mono">+{formatINR(p.amount)}</p>
                    <span className="text-[11px] text-white/30">Instalment #{p.sequence}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
