"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Phone,
  Calendar,
  Clock,
  BookOpen,
  CreditCard,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { COURSE_OPTIONS, TIME_SLOTS, PAYMENT_METHODS } from "@/lib/constants";
import { formatINR } from "@/lib/utils/currency";
import { formatDate, addDays, startOfDay } from "@/lib/utils/dates";
import { createStudentAction } from "@/lib/actions/student";

interface StudentFormProps {
  feeConfig?: { TEN_DAYS: number; TWENTYONE_DAYS: number };
}

export function StudentForm({
  feeConfig = { TEN_DAYS: 1500, TWENTYONE_DAYS: 2500 },
}: StudentFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Form State
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [fullName, setFullName] = useState("");
  const [manualFullNameOverride, setManualFullNameOverride] = useState(false);
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");

  const todayStr = new Date().toISOString().split("T")[0];
  const [startDate, setStartDate] = useState(todayStr);
  const [timeSlot, setTimeSlot] = useState("08:00");
  const [courseDays, setCourseDays] = useState<"TEN_DAYS" | "TWENTYONE_DAYS">("TWENTYONE_DAYS");

  const [paymentMethod, setPaymentMethod] = useState<"ONLINE" | "OFFLINE">("ONLINE");
  const [paymentAmount, setPaymentAmount] = useState<number>(1500);

  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Auto-generate Full Name if not manually overridden
  useEffect(() => {
    if (!manualFullNameOverride) {
      const generated = [name.trim(), surname.trim()].filter(Boolean).join(" ");
      setFullName(generated);
    }
  }, [name, surname, manualFullNameOverride]);

  // Derived Calculations
  const currentTotalFee =
    courseDays === "TWENTYONE_DAYS" ? feeConfig.TWENTYONE_DAYS : feeConfig.TEN_DAYS;
  const daysCount = courseDays === "TWENTYONE_DAYS" ? 21 : 10;
  const sDate = startDate ? new Date(startDate) : new Date();
  const eDate = addDays(sDate, daysCount - 1);
  const balance = Math.max(0, currentTotalFee - paymentAmount);

  // Quick preset options for Payment Amount
  const paymentPresets = [currentTotalFee, 1500, 1000, 500].filter(
    (val, idx, self) => val <= currentTotalFee && self.indexOf(val) === idx
  );

  const resetForm = () => {
    setName("");
    setSurname("");
    setFullName("");
    setManualFullNameOverride(false);
    setMobile("");
    setAddress("");
    setStartDate(todayStr);
    setTimeSlot("08:00");
    setCourseDays("TWENTYONE_DAYS");
    setPaymentMethod("ONLINE");
    setPaymentAmount(1500);
    setFormError(null);
  };

  const handleRegister = (registerAnother: boolean = false) => {
    setFormError(null);
    setSuccessMsg(null);

    // Client-side quick validation
    if (!name.trim() || !surname.trim()) {
      setFormError("Both Name and Surname are required.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      setFormError("Mobile number must be exactly 10 digits starting with 6-9.");
      return;
    }
    if (paymentAmount <= 0) {
      setFormError("First installment amount must be greater than 0.");
      return;
    }
    if (paymentAmount > currentTotalFee) {
      setFormError(`Payment amount cannot exceed total course fee of ${formatINR(currentTotalFee)}`);
      return;
    }

    startTransition(async () => {
      const result = await createStudentAction({
        name: name.trim(),
        surname: surname.trim(),
        fullName: fullName.trim() || `${name.trim()} ${surname.trim()}`,
        mobile: mobile.trim(),
        address: address.trim() || undefined,
        startDate: new Date(startDate),
        timeSlot,
        courseDays,
        paymentMethod,
        paymentAmount,
      });

      if (!result.ok) {
        setFormError(result.error || "Failed to register student.");
      } else {
        setSuccessMsg(`Student "${fullName || name}" registered successfully! Attendance sheet created.`);
        if (registerAnother) {
          resetForm();
        } else {
          setTimeout(() => {
            router.push("/students");
          }, 1200);
        }
      }
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Main 4-Section Form */}
      <div className="lg:col-span-8 space-y-6">
        {/* Alerts */}
        {formError && (
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-sm flex items-start gap-3 shadow-xs">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-500" />
            <div>
              <p className="font-semibold">Registration Issue</p>
              <p>{formError}</p>
            </div>
          </div>
        )}

        {successMsg && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-sm flex items-start gap-3 shadow-xs">
            <CheckCircle className="w-5 h-5 shrink-0 mt-0.5 text-emerald-500" />
            <div>
              <p className="font-semibold">Success!</p>
              <p>{successMsg}</p>
            </div>
          </div>
        )}

        {/* SECTION 1: Personal Information */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
              <User className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                1. Personal Information
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Student identification and contact details
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                First Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rahul"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Surname <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                placeholder="e.g. Sharma"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Full Name (Appears on Certificate & Invoice) <span className="text-rose-500">*</span>
                </label>
                {manualFullNameOverride && (
                  <button
                    type="button"
                    onClick={() => setManualFullNameOverride(false)}
                    className="text-[11px] text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Auto-sync
                  </button>
                )}
              </div>
              <input
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setManualFullNameOverride(true);
                }}
                placeholder="Auto-fills from First & Surname"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Mobile Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">
                  +91
                </div>
                <input
                  type="tel"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                  placeholder="9876543210"
                  className="w-full pl-12 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Address / Remarks (Optional)
              </label>
              <input
                type="text"
                maxLength={250}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Area, Landmark or City"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: Schedule Details */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400">
              <Calendar className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                2. Schedule & Slot
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Starting date and daily driving training batch
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Course Start Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Training Time Slot <span className="text-rose-500">*</span>
              </label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot} ({slot.startsWith("0") || Number(slot.split(":")[0]) < 12 ? "Morning" : "Afternoon/Evening"})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* SECTION 3: Course Information */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
              <BookOpen className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                3. Course Duration & Fee Selection
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Total training days determining course syllabus and fee
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {COURSE_OPTIONS.map((opt) => {
              const fee = opt.value === "TWENTYONE_DAYS" ? feeConfig.TWENTYONE_DAYS : feeConfig.TEN_DAYS;
              const isSelected = courseDays === opt.value;
              return (
                <div
                  key={opt.value}
                  onClick={() => {
                    setCourseDays(opt.value);
                    if (paymentAmount > fee) setPaymentAmount(fee);
                  }}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    isSelected
                      ? "border-blue-600 bg-blue-50/40 dark:bg-blue-950/30 shadow-xs"
                      : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {opt.label}
                    </span>
                    <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-400"}`}>
                      {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {opt.days} consecutive sessions
                    </span>
                    <span className="text-base font-bold text-blue-600 dark:text-blue-400 font-mono">
                      {formatINR(fee)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION 4: Payment Details (1st Installment) */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
              <CreditCard className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                4. First Installment Payment
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Initial registration fee received at admission (Receipt #1)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Payment Method <span className="text-rose-500">*</span>
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Payment Amount (₹) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min={100}
                max={currentTotalFee}
                step={100}
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono font-bold"
              />

              {/* Quick preset chips */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {paymentPresets.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setPaymentAmount(amt)}
                    className={`px-2 py-0.5 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
                      paymentAmount === amt
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
                    }`}
                  >
                    ₹{amt} {amt === currentTotalFee ? "(Full)" : ""}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STICKY SUMMARY PANEL (Right Column) */}
      <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
        <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-950 text-white border border-slate-800 shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Admission Summary
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-semibold">
              Live Preview
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400">Student:</span>
              <span className="font-semibold text-white truncate max-w-[160px]">
                {fullName || "—"}
              </span>
            </div>

            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400">Mobile:</span>
              <span className="font-mono text-white">
                {mobile ? `+91 ${mobile}` : "—"}
              </span>
            </div>

            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400">Course Plan:</span>
              <span className="font-medium text-white">
                {courseDays === "TWENTYONE_DAYS" ? "21 Days Training" : "10 Days Training"}
              </span>
            </div>

            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400">Schedule:</span>
              <span className="text-white text-xs text-right">
                {formatDate(sDate)} to {formatDate(eDate)}
                <br />
                <span className="text-blue-400 font-mono font-semibold">{timeSlot} Slot</span>
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 space-y-2.5">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400">Total Course Fee:</span>
              <span className="text-base font-bold font-mono text-white">
                {formatINR(currentTotalFee)}
              </span>
            </div>

            <div className="flex justify-between items-center text-sm">
              <span className="text-emerald-400">Advance Paid:</span>
              <span className="text-base font-bold font-mono text-emerald-400">
                - {formatINR(paymentAmount)}
              </span>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-slate-800/80">
              <span className="text-sm font-semibold text-amber-400">Balance Due:</span>
              <span className="text-xl font-extrabold font-mono text-amber-400">
                {formatINR(balance)}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 space-y-2.5">
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleRegister(false)}
              className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Registering...
                </span>
              ) : (
                <>
                  <span>Confirm & Register</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              type="button"
              disabled={isPending}
              onClick={() => handleRegister(true)}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs border border-slate-700 transition-all cursor-pointer"
            >
              Save & Register Another
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
