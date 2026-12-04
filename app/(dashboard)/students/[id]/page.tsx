import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronLeft,
  Edit,
  FileText,
  User,
  Phone,
  Calendar,
  Clock,
  MapPin,
  CheckCircle,
  XCircle,
  Clock3,
  CreditCard,
  CalendarDays,
  Receipt,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { getStudentById } from "@/lib/services/student.service";
import { formatINR } from "@/lib/utils/currency";
import { formatDate, getDayOfWeek } from "@/lib/utils/dates";
import { StudentAttendanceManager } from "@/components/attendance/StudentAttendanceManager";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function StudentDetailPage({ params }: PageProps) {
  const { id } = await params;
  const student = await getStudentById(id);

  if (!student) {
    notFound();
  }

  const isPaid = student.balance === 0;

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/students"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 mb-1 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Students
          </Link>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {student.fullName}
            </h2>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                isPaid
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
              }`}
            >
              {isPaid ? "Fees Cleared" : `Pending Due: ${formatINR(student.balance)}`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href={`/students/${student.id}/edit`}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold shadow-xs transition-colors"
          >
            <Edit className="w-4 h-4" />
            <span>Edit & Mark Attendance</span>
          </Link>

          <Link
            href={`/students/${student.id}/invoice`}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/25 transition-colors"
          >
            <FileText className="w-4 h-4" />
            <span>Generate & Print Bill</span>
          </Link>
        </div>
      </div>

      {/* Profile Overview Card */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* Avatar Initials */}
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
            {student.name.charAt(0)}
            {student.surname.charAt(0)}
          </div>

          {/* Quick Info Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1">
            <div>
              <p className="text-xs text-slate-400 font-medium">Contact</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white font-mono mt-0.5">
                +91 {student.mobile}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400 font-medium">Course Duration</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                {student.courseDays === "TWENTYONE_DAYS" ? "21 Days Training" : "10 Days Training"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400 font-medium">Daily Slot</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white font-mono mt-0.5">
                {student.timeSlot}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400 font-medium">Schedule Dates</p>
              <p className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5">
                {formatDate(student.startDate)} to {formatDate(student.endDate)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Attendance Summary 5-Stat Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-300">
          <p className="text-xs font-semibold uppercase tracking-wider">Present</p>
          <p className="text-2xl font-extrabold mt-1 font-mono">{student.stats.present}</p>
          <p className="text-[11px] opacity-75">Days attended</p>
        </div>

        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/40 text-rose-800 dark:text-rose-300">
          <p className="text-xs font-semibold uppercase tracking-wider">Absent</p>
          <p className="text-2xl font-extrabold mt-1 font-mono">{student.stats.absent}</p>
          <p className="text-[11px] opacity-75">Missed classes</p>
        </div>

        <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/40 text-purple-800 dark:text-purple-300">
          <p className="text-xs font-semibold uppercase tracking-wider">Holiday</p>
          <p className="text-2xl font-extrabold mt-1 font-mono">{student.stats.holiday}</p>
          <p className="text-[11px] opacity-75">Sunday / Off</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-300">
          <p className="text-xs font-semibold uppercase tracking-wider">Remaining</p>
          <p className="text-2xl font-extrabold mt-1 font-mono">{student.stats.notMarked}</p>
          <p className="text-[11px] opacity-75">Pending sessions</p>
        </div>

        <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40 text-blue-800 dark:text-blue-300 col-span-2 sm:col-span-1">
          <p className="text-xs font-semibold uppercase tracking-wider">Attendance %</p>
          <p className="text-2xl font-extrabold mt-1 font-mono">{student.stats.percentage}%</p>
          <p className="text-[11px] opacity-75">{student.stats.attended}/{student.totalDays} Total</p>
        </div>
      </div>

      {/* Two Columns: Payment History & Attendance Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Payment Ledger */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Receipt className="w-4.5 h-4.5 text-blue-600" />
                Payment Ledger
              </h3>
              <span className="text-xs font-semibold text-slate-400">
                {student.payments.length} installment(s)
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {student.payments.map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between">
                  <div>
                    <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 mb-0.5">
                      #{p.sequence} {p.sequence === 1 ? "(Advance)" : "(Installment)"}
                    </span>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      {p.receiptNo} • {p.method}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {formatDate(p.paidAt)} {p.reference ? `• ${p.reference}` : ""}
                    </p>
                  </div>

                  <div className="text-right font-mono">
                    <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      +{formatINR(p.amount)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-xs font-semibold">
              <div className="flex justify-between text-slate-500">
                <span>Total Course Fee:</span>
                <span className="font-mono text-slate-900 dark:text-white">{formatINR(student.totalFee)}</span>
              </div>
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Total Paid:</span>
                <span className="font-mono">-{formatINR(student.totalPaid)}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-100 dark:border-slate-800 text-sm font-bold">
                <span className={student.balance === 0 ? "text-slate-500" : "text-amber-600 dark:text-amber-400"}>
                  Balance Due:
                </span>
                <span className={`font-mono ${student.balance === 0 ? "text-slate-500" : "text-amber-600 dark:text-amber-400"}`}>
                  {formatINR(student.balance)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Attendance Logger & History */}
        <div className="lg:col-span-7">
          <StudentAttendanceManager
            studentId={student.id}
            studentName={student.fullName}
            totalDays={student.totalDays}
            initialAttendance={student.attendance as any}
          />
        </div>
      </div>
    </div>
  );
}
