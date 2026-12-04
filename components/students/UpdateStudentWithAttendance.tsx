"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  Phone,
  Calendar,
  Clock,
  BookOpen,
  CreditCard,
  CheckCircle,
  AlertCircle,
  Lock,
  PlusCircle,
  Save,
  Check,
  X,
  Sparkles,
  CalendarCheck,
  HelpCircle,
} from "lucide-react";
import { COURSE_OPTIONS, TIME_SLOTS, PAYMENT_METHODS } from "@/lib/constants";
import { formatINR } from "@/lib/utils/currency";
import { formatDate, formatDateISO, getDayOfWeek, isDateInFuture, startOfDay } from "@/lib/utils/dates";
import { updateStudentAction } from "@/lib/actions/student";
import { addPaymentAction } from "@/lib/actions/payment";
import { StudentAttendanceManager } from "@/components/attendance/StudentAttendanceManager";

interface StudentData {
  id: string;
  name: string;
  surname: string;
  fullName: string;
  mobile: string;
  address?: string | null;
  startDate: Date | string;
  endDate: Date | string;
  timeSlot: string;
  courseDays: "TEN_DAYS" | "TWENTYONE_DAYS";
  totalFee: number;
  totalPaid: number;
  balance: number;
  payments: Array<{
    id: string;
    sequence: number;
    amount: number;
    method: string;
    receiptNo: string;
    reference?: string | null;
    paidAt: Date | string;
  }>;
  attendance: Array<{
    id: string;
    dayNumber: number;
    date: Date | string;
    status: "PRESENT" | "ABSENT" | "HOLIDAY" | "NOT_MARKED";
    remark?: string | null;
  }>;
}

export function UpdateStudentWithAttendance({
  initialStudent,
}: {
  initialStudent: StudentData;
}) {
  const router = useRouter();

  // Basic Info Form State
  const [name, setName] = useState(initialStudent.name);
  const [surname, setSurname] = useState(initialStudent.surname);
  const [fullName, setFullName] = useState(initialStudent.fullName);
  const [mobile, setMobile] = useState(initialStudent.mobile);
  const [address, setAddress] = useState(initialStudent.address || "");
  const [startDate, setStartDate] = useState(
    formatDateISO(new Date(initialStudent.startDate))
  );
  const [timeSlot, setTimeSlot] = useState(initialStudent.timeSlot);
  const [courseDays, setCourseDays] = useState<"TEN_DAYS" | "TWENTYONE_DAYS">(
    initialStudent.courseDays
  );

  // Add Payment Form State
  const [addPaymentAmount, setAddPaymentAmount] = useState<number>(0);
  const [addPaymentMethod, setAddPaymentMethod] = useState<"ONLINE" | "OFFLINE">("ONLINE");
  const [addPaymentDate, setAddPaymentDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [addPaymentRef, setAddPaymentRef] = useState("");

  // Transitions & Feedback
  const [isSavingDetails, startSaveDetailsTransition] = useTransition();
  const [isAddingPayment, startAddPaymentTransition] = useTransition();

  const [detailError, setDetailError] = useState<string | null>(null);
  const [detailSuccess, setDetailSuccess] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState<string | null>(null);

  // Dynamic calculations
  const totalPaid = initialStudent.payments.reduce((s, p) => s + p.amount, 0);
  const currentBalance = Math.max(0, initialStudent.totalFee - totalPaid);
  const totalCourseDays = courseDays === "TWENTYONE_DAYS" ? 21 : 10;

  // Handle Basic Details Save
  const handleSaveDetails = () => {
    setDetailError(null);
    setDetailSuccess(null);

    startSaveDetailsTransition(async () => {
      const res = await updateStudentAction(initialStudent.id, {
        name: name.trim(),
        surname: surname.trim(),
        fullName: fullName.trim(),
        mobile: mobile.trim(),
        address: address.trim() || undefined,
        startDate: new Date(startDate),
        timeSlot,
        courseDays,
      });

      if (!res.ok) {
        setDetailError(res.error || "Failed to update student profile.");
      } else {
        setDetailSuccess("Student details updated successfully!");
        router.refresh();
      }
    });
  };

  // Handle Add Payment
  const handleAddPayment = () => {
    setPaymentError(null);
    setPaymentSuccess(null);

    if (addPaymentAmount <= 0) {
      setPaymentError("Payment amount must be greater than 0.");
      return;
    }

    if (addPaymentAmount > currentBalance) {
      setPaymentError(`Amount cannot exceed outstanding balance of ${formatINR(currentBalance)}.`);
      return;
    }

    startAddPaymentTransition(async () => {
      const res = await addPaymentAction(initialStudent.id, {
        amount: addPaymentAmount,
        method: addPaymentMethod,
        paidAt: new Date(addPaymentDate),
        reference: addPaymentRef.trim() || undefined,
      });

      if (!res.ok) {
        setPaymentError(res.error || "Failed to record payment.");
      } else {
        setPaymentSuccess(`Payment of ${formatINR(addPaymentAmount)} recorded! Receipt: ${res.receiptNo}`);
        setAddPaymentAmount(0);
        setAddPaymentRef("");
        router.refresh();
      }
    });
  };



  return (
    <div className="space-y-10 pb-16">
      {/* Sticky Sub-navigation Jump Links */}
      <div className="sticky top-16 z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <a
            href="#details"
            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            1. Student Info
          </a>
          <a
            href="#payments"
            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            2. Payment Ledger
          </a>
          <a
            href="#attendance"
            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 transition-colors"
          >
            3. Attendance Sheet
          </a>
        </div>

        <div className="text-xs font-semibold text-slate-500 font-mono">
          Balance: {formatINR(currentBalance)}
        </div>
      </div>

      {/* SECTION 1: Personal & Course Information */}
      <section id="details" className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Student Profile & Schedule Details
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Update personal information and course batch
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveDetails}
            disabled={isSavingDetails}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-md shadow-blue-600/20 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSavingDetails ? "Saving Details..." : "Save Details"}</span>
          </button>
        </div>

        {detailError && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{detailError}</span>
          </div>
        )}

        {detailSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{detailSuccess}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              First Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-xs sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Surname
            </label>
            <input
              type="text"
              value={surname}
              onChange={(e) => setSurname(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-xs sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Full Name (Certificate)
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-xs sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Mobile Number
            </label>
            <input
              type="tel"
              maxLength={10}
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 font-mono text-xs sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Course Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-xs sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Time Slot
            </label>
            <select
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-xs sm:text-sm cursor-pointer"
            >
              {TIME_SLOTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Address / Notes
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Residential address or reference"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-xs sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Course Duration
            </label>
            <select
              value={courseDays}
              onChange={(e) => setCourseDays(e.target.value as any)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-xs sm:text-sm cursor-pointer"
            >
              <option value="TWENTYONE_DAYS">21 Days Training</option>
              <option value="TEN_DAYS">10 Days Training</option>
            </select>
          </div>
        </div>
      </section>

      {/* SECTION 2: Payment History & Add Installment */}
      <section id="payments" className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Payment History & Installment Additions
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                First installment is locked; add second or final installments
              </p>
            </div>
          </div>

          <div className="text-right">
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full ${
                currentBalance === 0
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
              }`}
            >
              {currentBalance === 0 ? "Fully Paid" : `Outstanding: ${formatINR(currentBalance)}`}
            </span>
          </div>
        </div>

        {paymentError && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{paymentError}</span>
          </div>
        )}

        {paymentSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{paymentSuccess}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Running Ledger Table */}
          <div className="lg:col-span-7 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Recorded Transactions
            </h4>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
              {initialStudent.payments.map((p) => {
                const isLockedFirst = p.sequence === 1;
                return (
                  <div
                    key={p.id}
                    className="p-3.5 bg-white dark:bg-slate-900 flex items-center justify-between text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white">
                          #{p.sequence} {isLockedFirst ? "First Payment" : "Subsequent Installment"}
                        </span>
                        {isLockedFirst && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                            <Lock className="w-3 h-3 text-slate-400" /> Locked (BR-4)
                          </span>
                        )}
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 font-mono">
                        {p.receiptNo} • {p.method} • {formatDate(p.paidAt)}
                      </p>
                      {p.reference && (
                        <p className="text-[11px] text-slate-400">Ref: {p.reference}</p>
                      )}
                    </div>

                    <div className="text-right font-mono">
                      <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        +{formatINR(p.amount)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add Installment Form Card */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-emerald-600" />
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Record New Installment
              </h4>
            </div>

            {currentBalance <= 0 ? (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs space-y-1">
                <p className="font-bold">Full Course Fee Cleared</p>
                <p>This student has no outstanding balance due.</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Amount to Add (₹)
                    </label>
                    <button
                      type="button"
                      onClick={() => setAddPaymentAmount(currentBalance)}
                      className="text-[11px] font-bold text-blue-600 hover:underline"
                    >
                      Pay Full Due ({formatINR(currentBalance)})
                    </button>
                  </div>
                  <input
                    type="number"
                    min={100}
                    max={currentBalance}
                    step={100}
                    value={addPaymentAmount || ""}
                    onChange={(e) => setAddPaymentAmount(Number(e.target.value))}
                    placeholder={`Max ₹${currentBalance}`}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-sm font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Method
                    </label>
                    <select
                      value={addPaymentMethod}
                      onChange={(e) => setAddPaymentMethod(e.target.value as any)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    >
                      <option value="ONLINE">Online (UPI)</option>
                      <option value="OFFLINE">Offline (Cash)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Payment Date
                    </label>
                    <input
                      type="date"
                      value={addPaymentDate}
                      onChange={(e) => setAddPaymentDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    UTR / Note (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={50}
                    value={addPaymentRef}
                    onChange={(e) => setAddPaymentRef(e.target.value)}
                    placeholder="e.g. GooglePay txn ID"
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                </div>

                <button
                  type="button"
                  disabled={isAddingPayment || addPaymentAmount <= 0}
                  onClick={handleAddPayment}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md shadow-emerald-600/20 transition-all cursor-pointer disabled:opacity-40"
                >
                  {isAddingPayment ? "Adding Payment..." : `Save Payment (+${formatINR(addPaymentAmount || 0)})`}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 3: Attendance Logger */}
      <section id="attendance">
        <StudentAttendanceManager
          studentId={initialStudent.id}
          studentName={initialStudent.fullName}
          totalDays={totalCourseDays}
          initialAttendance={initialStudent.attendance as any}
        />
      </section>
    </div>
  );
}
