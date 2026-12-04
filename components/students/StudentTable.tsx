"use client";

import { useState, useMemo, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  FileText,
  Trash2,
  AlertTriangle,
  UserPlus,
  CheckCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { formatINR } from "@/lib/utils/currency";
import { formatDate } from "@/lib/utils/dates";
import { deleteStudentAction } from "@/lib/actions/student";

interface StudentRow {
  id: string;
  fullName: string;
  mobile: string;
  courseDays: string;
  startDate: Date | string;
  timeSlot: string;
  totalFee: number;
  totalPaid: number;
  balance: number;
  attendedDays: number;
  totalDays: number;
  status: string;
  computedPaymentStatus: "PAID" | "PARTIAL";
}

interface StudentTableProps {
  students: StudentRow[];
}

export function StudentTable({ students }: StudentTableProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [courseFilter, setCourseFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Delete modal state
  const [deletingStudent, setDeletingStudent] = useState<StudentRow | null>(null);
  const [confirmInput, setConfirmInput] = useState("");
  const [isDeleting, startDeleteTransition] = useTransition();

  // Live Filtering & Search
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesSearch =
        searchTerm === "" ||
        s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.mobile.includes(searchTerm);

      const matchesCourse =
        courseFilter === "ALL" || s.courseDays === courseFilter;

      const matchesPayment =
        paymentFilter === "ALL" || s.computedPaymentStatus === paymentFilter;

      return matchesSearch && matchesCourse && matchesPayment;
    });
  }, [students, searchTerm, courseFilter, paymentFilter]);

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const paginatedStudents = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredStudents.slice(start, start + pageSize);
  }, [filteredStudents, page, pageSize]);

  // CSV Export handler
  const handleExportCSV = () => {
    const headers = [
      "ID",
      "Full Name",
      "Mobile",
      "Course",
      "Start Date",
      "Time Slot",
      "Total Fee",
      "Paid Amount",
      "Balance",
      "Attendance",
      "Payment Status",
    ];

    const rows = filteredStudents.map((s) => [
      s.id,
      `"${s.fullName}"`,
      s.mobile,
      s.courseDays === "TWENTYONE_DAYS" ? "21 Days" : "10 Days",
      formatDate(s.startDate),
      s.timeSlot,
      s.totalFee,
      s.totalPaid,
      s.balance,
      `${s.attendedDays}/${s.totalDays}`,
      s.computedPaymentStatus,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `DriveSchool_Students_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeleteConfirm = () => {
    if (!deletingStudent) return;
    if (confirmInput.trim().toLowerCase() !== deletingStudent.fullName.trim().toLowerCase()) {
      alert("Name does not match confirmation.");
      return;
    }

    startDeleteTransition(async () => {
      const res = await deleteStudentAction(deletingStudent.id);
      if (res.ok) {
        setDeletingStudent(null);
        setConfirmInput("");
        router.refresh();
      } else {
        alert(res.error || "Failed to delete student");
      }
    });
  };

  return (
    <div className="space-y-4">
      {/* Top Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            placeholder="Search by student name or mobile..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        {/* Filter Chips & CSV Export */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
          {/* Course filter select */}
          <select
            value={courseFilter}
            onChange={(e) => {
              setCourseFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Courses</option>
            <option value="TWENTYONE_DAYS">21 Days</option>
            <option value="TEN_DAYS">10 Days</option>
          </select>

          {/* Payment filter select */}
          <select
            value={paymentFilter}
            onChange={(e) => {
              setPaymentFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Payment Status</option>
            <option value="PAID">Paid in Full</option>
            <option value="PARTIAL">Has Pending Due</option>
          </select>

          {/* CSV Export */}
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4">#</th>
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Course</th>
                <th className="py-3.5 px-4">Schedule</th>
                <th className="py-3.5 px-4">Total Fee</th>
                <th className="py-3.5 px-4">Paid / Balance</th>
                <th className="py-3.5 px-4">Attendance</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs sm:text-sm">
              {paginatedStudents.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                        <Search className="w-6 h-6" />
                      </div>
                      <p className="font-medium text-slate-600 dark:text-slate-300">
                        No students found matching your filters.
                      </p>
                      <Link
                        href="/students/new"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold text-xs shadow-sm hover:bg-blue-500 transition-colors"
                      >
                        <UserPlus className="w-4 h-4" /> Register New Student
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedStudents.map((s, idx) => {
                  const seqNum = (page - 1) * pageSize + idx + 1;
                  const isPaid = s.balance === 0;

                  return (
                    <tr
                      key={s.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
                    >
                      <td className="py-3.5 px-4 text-slate-400 font-mono text-xs">
                        {String(seqNum).padStart(2, "0")}
                      </td>

                      <td className="py-3.5 px-4">
                        <Link
                          href={`/students/${s.id}`}
                          className="font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors block"
                        >
                          {s.fullName}
                        </Link>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                          {s.mobile}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            s.courseDays === "TWENTYONE_DAYS"
                              ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                              : "bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300"
                          }`}
                        >
                          {s.courseDays === "TWENTYONE_DAYS" ? "21 Days" : "10 Days"}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {formatDate(s.startDate)}
                        </p>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                          {s.timeSlot}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-slate-800 dark:text-slate-200">
                        {formatINR(s.totalFee)}
                      </td>

                      <td className="py-3.5 px-4 font-mono">
                        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          {formatINR(s.totalPaid)}
                        </p>
                        <p
                          className={`text-[11px] font-semibold ${
                            isPaid ? "text-slate-400" : "text-amber-600 dark:text-amber-400"
                          }`}
                        >
                          {isPaid ? "Balance: ₹0" : `Due: ${formatINR(s.balance)}`}
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="text-slate-700 dark:text-slate-300 font-mono">
                              {s.attendedDays}/{s.totalDays}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {Math.round((s.attendedDays / s.totalDays) * 100)}%
                            </span>
                          </div>
                          <div className="w-20 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full"
                              style={{
                                width: `${Math.min(100, (s.attendedDays / s.totalDays) * 100)}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            isPaid
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                          }`}
                        >
                          {isPaid ? "Paid" : "Partial"}
                        </span>
                      </td>

                      {/* Action buttons */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1 justify-end">
                          <Link
                            href={`/students/${s.id}`}
                            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-blue-600 transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>

                          <Link
                            href={`/students/${s.id}/edit`}
                            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-amber-600 transition-colors"
                            title="Edit & Attendance"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>

                          <Link
                            href={`/students/${s.id}/invoice`}
                            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 transition-colors"
                            title="Print Invoice"
                          >
                            <FileText className="w-4 h-4" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => {
                              setDeletingStudent(s);
                              setConfirmInput("");
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Delete Student"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination bar */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div>
            Showing {(page - 1) * pageSize + 1} to{" "}
            {Math.min(filteredStudents.length, page * pageSize)} of{" "}
            {filteredStudents.length} students
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="font-semibold text-slate-800 dark:text-slate-200 px-2">
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deletingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-3 rounded-2xl bg-rose-100 dark:bg-rose-950/60">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-base text-slate-900 dark:text-white">
                  Delete Student Record
                </h4>
                <p className="text-xs text-slate-500">Irreversible Action</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300">
              Are you sure you want to delete{" "}
              <strong className="text-slate-900 dark:text-white">
                {deletingStudent.fullName}
              </strong>
              ? All payments and attendance records will be permanently removed.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Type student name{" "}
                <span className="text-rose-500">"{deletingStudent.fullName}"</span> to confirm:
              </label>
              <input
                type="text"
                value={confirmInput}
                onChange={(e) => setConfirmInput(e.target.value)}
                placeholder={deletingStudent.fullName}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeletingStudent(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  isDeleting ||
                  confirmInput.trim().toLowerCase() !== deletingStudent.fullName.trim().toLowerCase()
                }
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs shadow-md shadow-rose-600/30 transition-all cursor-pointer disabled:opacity-40"
              >
                {isDeleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
