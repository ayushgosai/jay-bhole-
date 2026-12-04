"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarCheck,
  Clock,
  User,
  Check,
  X,
  Sparkles,
  Calendar,
  Plus,
  Save,
  AlertCircle,
} from "lucide-react";
import { quickMarkAttendanceAction, recordAttendanceAction } from "@/lib/actions/attendance";
import { formatDate, formatDateISO, getDayOfWeek } from "@/lib/utils/dates";

interface RosterItem {
  studentId: string;
  fullName: string;
  mobile: string;
  timeSlot: string;
  courseDays: string;
  totalDays: number;
  attendedCount: number;
  todayAttendance: {
    id?: string;
    status: string;
    dayNumber?: number;
    remark?: string | null;
  } | null;
}

export function DailyAttendanceRoster({
  initialRoster,
}: {
  initialRoster: RosterItem[];
}) {
  const router = useRouter();
  const [roster, setRoster] = useState(initialRoster);
  const [isPending, startTransition] = useTransition();
  const [savingId, setSavingId] = useState<string | null>(null);

  // Selected date state
  const [selectedDate, setSelectedDate] = useState<string>(formatDateISO(new Date()));

  // Quick Log Modal/Drawer state
  const [showQuickLog, setShowQuickLog] = useState(false);
  const [quickStudentId, setQuickStudentId] = useState(initialRoster[0]?.studentId || "");
  const [quickDayNumber, setQuickDayNumber] = useState(1);
  const [quickDayLabel, setQuickDayLabel] = useState("");
  const [quickStatus, setQuickStatus] = useState<"PRESENT" | "ABSENT" | "HOLIDAY">("PRESENT");
  const [quickRemark, setQuickRemark] = useState("");
  const [quickError, setQuickError] = useState<string | null>(null);
  const [quickSuccess, setQuickSuccess] = useState<string | null>(null);

  const selectedDayName = getDayOfWeek(new Date(selectedDate));

  // Quick mark for a student on the chosen date
  const handleMark = (studentId: string, status: "PRESENT" | "ABSENT" | "HOLIDAY") => {
    setSavingId(studentId);

    startTransition(async () => {
      const res = await quickMarkAttendanceAction(studentId, status, undefined, selectedDate);
      if (res.ok) {
        setRoster((prev) =>
          prev.map((item) => {
            if (item.studentId === studentId) {
              const wasAttended =
                item.todayAttendance?.status === "PRESENT" ||
                item.todayAttendance?.status === "HOLIDAY";
              const nowAttended = status === "PRESENT" || status === "HOLIDAY";
              const countDelta = !wasAttended && nowAttended ? 1 : wasAttended && !nowAttended ? -1 : 0;

              return {
                ...item,
                attendedCount: Math.max(0, item.attendedCount + countDelta),
                todayAttendance: {
                  ...item.todayAttendance,
                  status,
                },
              };
            }
            return item;
          })
        );
        router.refresh();
      }
      setSavingId(null);
    });
  };

  // Submit quick log form
  const handleQuickLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuickError(null);
    setQuickSuccess(null);

    if (!quickStudentId) {
      setQuickError("Please select a student.");
      return;
    }

    startTransition(async () => {
      const res = await recordAttendanceAction({
        studentId: quickStudentId,
        date: new Date(selectedDate),
        dayNumber: quickDayNumber,
        dayLabel: quickDayLabel.trim() || undefined,
        status: quickStatus,
        remark: quickRemark.trim() || undefined,
      });

      if (!res.ok) {
        setQuickError(res.error || "Failed to record attendance.");
      } else {
        setQuickSuccess("Attendance recorded successfully!");
        setQuickRemark("");
        setShowQuickLog(false);
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-5">
      {/* ── TOP CONTROL BAR ── */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Date Selector */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="p-2 rounded-xl bg-[#0B2545] text-[#FBBF24]">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Select Attendance Date &amp; Day
            </label>
            <div className="flex items-center gap-2 mt-0.5">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm font-bold text-slate-900 dark:text-white cursor-pointer"
              />
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2.5 py-1 rounded-lg">
                {selectedDayName}
              </span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={() => setShowQuickLog(!showQuickLog)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#0d2d59] text-white font-bold text-xs shadow-md shadow-[#0B2545]/20 transition-all cursor-pointer self-start sm:self-auto"
        >
          {showQuickLog ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4 text-[#FBBF24]" />}
          <span>{showQuickLog ? "Close Form" : "+ Record Attendance"}</span>
        </button>
      </div>

      {/* ── QUICK RECORD FORM ── */}
      {showQuickLog && (
        <form
          onSubmit={handleQuickLogSubmit}
          className="p-5 sm:p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 shadow-xs space-y-4 animate-in fade-in duration-200"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#0B2545] dark:text-[#FBBF24] uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Kisi Bhi Student Ki Date Aur Day Likhein</span>
          </div>

          {quickError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{quickError}</span>
            </div>
          )}

          {quickSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{quickSuccess}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            {/* Student Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Student Name *
              </label>
              <select
                required
                value={quickStudentId}
                onChange={(e) => {
                  setQuickStudentId(e.target.value);
                  const st = roster.find((r) => r.studentId === e.target.value);
                  if (st) {
                    setQuickDayNumber(st.attendedCount + 1);
                  }
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
              >
                {roster.map((s) => (
                  <option key={s.studentId} value={s.studentId}>
                    {s.fullName} ({s.timeSlot})
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Date (Tarikh) *
              </label>
              <input
                type="date"
                required
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold"
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">{selectedDayName}</span>
            </div>

            {/* Day / Session */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Day Number (Din) *
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={1}
                  max={50}
                  required
                  value={quickDayNumber}
                  onChange={(e) => setQuickDayNumber(Number(e.target.value))}
                  className="w-16 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-mono font-bold text-center"
                />
                <input
                  type="text"
                  placeholder={`e.g. ${selectedDayName}`}
                  value={quickDayLabel}
                  onChange={(e) => setQuickDayLabel(e.target.value)}
                  className="flex-1 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Status *
              </label>
              <select
                value={quickStatus}
                onChange={(e) => setQuickStatus(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-bold"
              >
                <option value="PRESENT">✓ Present (Aaye)</option>
                <option value="ABSENT">✕ Absent (Nahi Aaye)</option>
                <option value="HOLIDAY">Holiday (Chhutti)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Driving Topic / Practice Notes (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Steering control, reverse parking, 3rd gear practice..."
              value={quickRemark}
              onChange={(e) => setQuickRemark(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowQuickLog(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isPending ? "Saving..." : "Save Attendance Entry"}</span>
            </button>
          </div>
        </form>
      )}

      {/* ── ROSTER LIST ── */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50/80 dark:bg-slate-800/40 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Active Students ({roster.length}) — Date: {formatDate(new Date(selectedDate))} ({selectedDayName})
          </span>
          <span className="text-[11px] text-slate-400">
            Click Present / Absent to mark for this date
          </span>
        </div>

        {roster.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <p className="text-sm font-semibold">No active students registered.</p>
          </div>
        ) : (
          roster.map((item) => {
            const currentStatus = item.todayAttendance?.status || "NOT_MARKED";
            const isSaving = savingId === item.studentId && isPending;
            const progress = Math.min(100, Math.round((item.attendedCount / item.totalDays) * 100));

            return (
              <div
                key={item.studentId}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/students/${item.studentId}`}
                      className="font-bold text-sm text-slate-900 dark:text-white hover:text-blue-600"
                    >
                      {item.fullName}
                    </Link>
                    <span className="text-[11px] font-mono text-slate-400">
                      (+91 {item.mobile})
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded-md font-mono">
                      <Clock className="w-3 h-3" /> {item.timeSlot}
                    </span>
                    <span>• {item.courseDays === "TWENTYONE_DAYS" ? "21 Days" : "10 Days"}</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      • {item.attendedCount}/{item.totalDays} Attended ({progress}%)
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleMark(item.studentId, "PRESENT")}
                    className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                      currentStatus === "PRESENT"
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-emerald-50 hover:text-emerald-700"
                    }`}
                  >
                    ✓ Present
                  </button>

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleMark(item.studentId, "ABSENT")}
                    className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                      currentStatus === "ABSENT"
                        ? "bg-rose-600 text-white shadow-sm"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                    }`}
                  >
                    ✕ Absent
                  </button>

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleMark(item.studentId, "HOLIDAY")}
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                      currentStatus === "HOLIDAY"
                        ? "bg-purple-600 text-white shadow-sm"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-purple-50 hover:text-purple-700"
                    }`}
                  >
                    Holiday
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
