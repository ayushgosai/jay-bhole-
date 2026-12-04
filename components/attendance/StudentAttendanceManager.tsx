"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CalendarCheck,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Clock,
  Sparkles,
  AlertCircle,
  Save,
} from "lucide-react";
import { formatDate, formatDateISO, getDayOfWeek } from "@/lib/utils/dates";
import {
  recordAttendanceAction,
  updateAttendanceAction,
  deleteAttendanceAction,
} from "@/lib/actions/attendance";

interface AttendanceRecord {
  id: string;
  date: Date | string;
  dayNumber: number;
  status: string; // PRESENT | ABSENT | HOLIDAY | NOT_MARKED
  remark?: string | null;
}

interface StudentAttendanceManagerProps {
  studentId: string;
  studentName: string;
  totalDays: number;
  initialAttendance: AttendanceRecord[];
}

export function StudentAttendanceManager({
  studentId,
  studentName,
  totalDays,
  initialAttendance,
}: StudentAttendanceManagerProps) {
  const router = useRouter();
  const [attendanceList, setAttendanceList] = useState<AttendanceRecord[]>(initialAttendance);
  const [isPending, startTransition] = useTransition();

  // Form State for Adding New Session
  const [showAddForm, setShowAddForm] = useState(false);
  const [formDate, setFormDate] = useState<string>(formatDateISO(new Date()));
  const [formDayNumber, setFormDayNumber] = useState<number>(() => {
    return initialAttendance.length + 1;
  });
  const [formDayLabel, setFormDayLabel] = useState<string>("");
  const [formStatus, setFormStatus] = useState<"PRESENT" | "ABSENT" | "HOLIDAY">("PRESENT");
  const [formRemark, setFormRemark] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Edit State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState<string>("");
  const [editDayNumber, setEditDayNumber] = useState<number>(1);
  const [editDayLabel, setEditDayLabel] = useState<string>("");
  const [editStatus, setEditStatus] = useState<"PRESENT" | "ABSENT" | "HOLIDAY">("PRESENT");
  const [editRemark, setEditRemark] = useState<string>("");

  // Derived calculations
  const presentCount = attendanceList.filter((a) => a.status === "PRESENT").length;
  const absentCount = attendanceList.filter((a) => a.status === "ABSENT").length;
  const holidayCount = attendanceList.filter((a) => a.status === "HOLIDAY").length;
  const remainingCount = Math.max(0, totalDays - presentCount);
  const progressPercent = Math.min(100, Math.round((presentCount / totalDays) * 100));

  // Current day of week for selected form date
  const selectedDayOfWeek = getDayOfWeek(new Date(formDate));

  // Handle Submit New Attendance Record
  const handleAddAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!formDate) {
      setFormError("Please select a valid date.");
      return;
    }

    startTransition(async () => {
      const res = await recordAttendanceAction({
        studentId,
        date: new Date(formDate),
        dayNumber: formDayNumber,
        dayLabel: formDayLabel.trim() || undefined,
        status: formStatus,
        remark: formRemark.trim() || undefined,
      });

      if (!res.ok) {
        setFormError(res.error || "Failed to record attendance.");
      } else {
        setFormSuccess("Attendance recorded successfully!");
        setFormRemark("");
        // Auto increment day number for next entry
        setFormDayNumber((prev) => prev + 1);
        setShowAddForm(false);
        router.refresh();
      }
    });
  };

  // Start Editing a row
  const startEdit = (record: AttendanceRecord) => {
    setEditingId(record.id);
    setEditDate(formatDateISO(new Date(record.date)));
    setEditDayNumber(record.dayNumber);
    setEditStatus(record.status as any);
    setEditRemark(record.remark || "");
  };

  // Save Edited row
  const handleSaveEdit = (attendanceId: string) => {
    startTransition(async () => {
      const res = await updateAttendanceAction({
        attendanceId,
        studentId,
        date: new Date(editDate),
        dayNumber: editDayNumber,
        dayLabel: editDayLabel.trim() || undefined,
        status: editStatus,
        remark: editRemark.trim() || undefined,
      });

      if (res.ok) {
        setEditingId(null);
        router.refresh();
      } else {
        alert(res.error || "Failed to update record");
      }
    });
  };

  // Handle Delete a row
  const handleDelete = (attendanceId: string) => {
    if (!confirm("Are you sure you want to delete this attendance entry?")) return;

    startTransition(async () => {
      const res = await deleteAttendanceAction(attendanceId, studentId);
      if (res.ok) {
        setAttendanceList((prev) => prev.filter((a) => a.id !== attendanceId));
        router.refresh();
      } else {
        alert(res.error || "Failed to delete record");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* ── SUMMARY STATS BAR ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-300">
          <p className="text-[11px] font-bold uppercase tracking-wider">Sessions Attended</p>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-extrabold font-mono">{presentCount}</span>
            <span className="text-xs opacity-75">/ {totalDays} Target</span>
          </div>
          <p className="text-[11px] opacity-75 mt-0.5">{progressPercent}% completed</p>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/40 text-amber-800 dark:text-amber-300">
          <p className="text-[11px] font-bold uppercase tracking-wider">Remaining Days</p>
          <p className="text-2xl font-extrabold mt-1 font-mono">{remainingCount}</p>
          <p className="text-[11px] opacity-75 mt-0.5">Sessions pending</p>
        </div>

        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/40 text-rose-800 dark:text-rose-300">
          <p className="text-[11px] font-bold uppercase tracking-wider">Absent Days</p>
          <p className="text-2xl font-extrabold mt-1 font-mono">{absentCount}</p>
          <p className="text-[11px] opacity-75 mt-0.5">Missed classes</p>
        </div>

        <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/40 text-purple-800 dark:text-purple-300">
          <p className="text-[11px] font-bold uppercase tracking-wider">Holiday / Off</p>
          <p className="text-2xl font-extrabold mt-1 font-mono">{holidayCount}</p>
          <p className="text-[11px] opacity-75 mt-0.5">Academy closed</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-2">
        <div className="flex justify-between items-center text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span>Course Completion Progress ({presentCount} of {totalDays} Sessions)</span>
          <span className="font-mono">{progressPercent}%</span>
        </div>
        <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* ── RECORD ATTENDANCE CARD ── */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-purple-600" />
              Daily Attendance Logger
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Admin student ki kis din, kis date pe aaya vo yahan likh aur record kar sakte hain.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#0d2d59] text-white font-bold text-xs shadow-md shadow-[#0B2545]/20 transition-all cursor-pointer self-start sm:self-auto"
          >
            {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4 text-[#FBBF24]" />}
            <span>{showAddForm ? "Close Form" : "+ Record Attendance"}</span>
          </button>
        </div>

        {/* Form to Add Attendance Record */}
        {showAddForm && (
          <form
            onSubmit={handleAddAttendance}
            className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-4 animate-in fade-in duration-200"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#0B2545] dark:text-[#FBBF24] uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>Nayi Attendance Entry Likhein</span>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Date Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Date (Tarikh) *
                </label>
                <div className="relative">
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <p className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold mt-1">
                  Day: {selectedDayOfWeek}
                </p>
              </div>

              {/* Day / Session Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Day Number (Din) *
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400 font-mono">Day</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    required
                    value={formDayNumber}
                    onChange={(e) => setFormDayNumber(Number(e.target.value))}
                    className="w-20 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-mono font-bold text-center"
                  />
                  <input
                    type="text"
                    placeholder={`e.g. ${selectedDayOfWeek}`}
                    value={formDayLabel}
                    onChange={(e) => setFormDayLabel(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Example: Day {formDayNumber} ({selectedDayOfWeek})</p>
              </div>

              {/* Attendance Status */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Status (Haazri) *
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-700/60">
                  <button
                    type="button"
                    onClick={() => setFormStatus("PRESENT")}
                    className={`py-1.5 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                      formStatus === "PRESENT"
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
                    }`}
                  >
                    ✓ Present
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormStatus("ABSENT")}
                    className={`py-1.5 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                      formStatus === "ABSENT"
                        ? "bg-rose-600 text-white shadow-xs"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
                    }`}
                  >
                    ✕ Absent
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormStatus("HOLIDAY")}
                    className={`py-1.5 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                      formStatus === "HOLIDAY"
                        ? "bg-purple-600 text-white shadow-xs"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
                    }`}
                  >
                    Holiday
                  </button>
                </div>
              </div>
            </div>

            {/* Driving Topic / Remark */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Driving Practice / Topic / Notes (Optional)
              </label>
              <input
                type="text"
                maxLength={150}
                placeholder="e.g. Steering control, clutch, reverse parking, traffic driving..."
                value={formRemark}
                onChange={(e) => setFormRemark(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400"
              />
            </div>

            {/* Submit Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isPending}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{isPending ? "Saving..." : "Save Attendance"}</span>
              </button>
            </div>
          </form>
        )}

        {/* ── RECORDED SESSIONS LIST / TABLE ── */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Recorded Attendance Sessions ({attendanceList.length})
            </h4>
            <span className="text-[11px] text-slate-400">
              Total Course Target: {totalDays} Sessions
            </span>
          </div>

          {attendanceList.length === 0 ? (
            <div className="p-10 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-800 text-slate-400">
              <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50 text-slate-400" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Abhi tak koi attendance record nahi hai.
              </p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                Upar <strong>"+ Record Attendance"</strong> button dabayein aur student ki date aur day likh kar attendance save karein.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
              {attendanceList.map((record) => {
                const isEditing = editingId === record.id;
                const sessionDate = new Date(record.date);
                const dayName = getDayOfWeek(sessionDate);

                if (isEditing) {
                  return (
                    <div
                      key={record.id}
                      className="p-4 bg-blue-50/50 dark:bg-blue-950/20 space-y-3 border-l-4 border-blue-600"
                    >
                      <p className="text-xs font-bold text-blue-700 dark:text-blue-300">
                        Edit Session #{record.dayNumber}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Date
                          </label>
                          <input
                            type="date"
                            value={editDate}
                            onChange={(e) => setEditDate(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Day Number
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={editDayNumber}
                            onChange={(e) => setEditDayNumber(Number(e.target.value))}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Status
                          </label>
                          <select
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value as any)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                          >
                            <option value="PRESENT">✓ Present</option>
                            <option value="ABSENT">✕ Absent</option>
                            <option value="HOLIDAY">Holiday</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Driving Topic / Notes
                          </label>
                          <input
                            type="text"
                            value={editRemark}
                            onChange={(e) => setEditRemark(e.target.value)}
                            placeholder="Optional notes"
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleSaveEdit(record.id)}
                          className="px-4 py-1.5 rounded-lg bg-blue-600 text-white font-bold text-xs hover:bg-blue-500 shadow-sm"
                        >
                          Save Changes
                        </button>
                      </div>
                    </div>
                  );
                }

                let badge = (
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                    Not Marked
                  </span>
                );

                if (record.status === "PRESENT") {
                  badge = (
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40">
                      ✓ Present
                    </span>
                  );
                } else if (record.status === "ABSENT") {
                  badge = (
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800/40">
                      ✕ Absent
                    </span>
                  );
                } else if (record.status === "HOLIDAY") {
                  badge = (
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800/40">
                      Holiday
                    </span>
                  );
                }

                return (
                  <div
                    key={record.id}
                    className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-3">
                      {/* Day Number Badge */}
                      <div className="w-10 h-10 rounded-xl bg-[#0B2545] text-[#FBBF24] flex flex-col items-center justify-center font-bold shrink-0">
                        <span className="text-[9px] uppercase tracking-wider text-white/70">Day</span>
                        <span className="text-xs font-mono font-black -mt-0.5">
                          {String(record.dayNumber).padStart(2, "0")}
                        </span>
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900 dark:text-white">
                            {formatDate(record.date)}
                          </span>
                          <span className="text-xs font-semibold text-slate-400">
                            ({dayName})
                          </span>
                        </div>

                        {record.remark ? (
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-medium">
                            📝 {record.remark}
                          </p>
                        ) : (
                          <p className="text-[11px] text-slate-400 italic mt-0.5">
                            Driving session completed
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <div>{badge}</div>

                      {/* Action buttons */}
                      <button
                        type="button"
                        onClick={() => startEdit(record)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors cursor-pointer"
                        title="Edit entry"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(record.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                        title="Delete entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
