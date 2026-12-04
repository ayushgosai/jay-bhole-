import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { PrintButton } from "@/components/invoice/PrintButton";
import { getStudentById } from "@/lib/services/student.service";
import { getOrCreateInvoice } from "@/lib/services/invoice.service";
import { formatINR } from "@/lib/utils/currency";
import { formatDate } from "@/lib/utils/dates";
import { numberToIndianWords } from "@/lib/utils/number-to-words";
import { getSchoolSettings } from "@/lib/services/settings.service";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function InvoicePage({ params }: PageProps) {
  const { id } = await params;

  const student = await getStudentById(id);
  if (!student) notFound();

  const { invoice } = await getOrCreateInvoice(id);
  const settings = await getSchoolSettings();

  const totalDays = student.courseDays === "TWENTYONE_DAYS" ? 21 : 10;
  const courseName =
    student.courseDays === "TWENTYONE_DAYS"
      ? "21 Days Complete Driving Course"
      : "10 Days Fast-Track Driving Course";

  const totalPaid = student.totalPaid;
  const balance = student.balance;

  return (
    <>
      {/* Print Controls — hidden on print */}
      <div className="no-print mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <Link
            href={`/students/${student.id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#0B2545] mb-1 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Profile
          </Link>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Invoice — {invoice.invoiceNo}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={`/api/invoice/${id}/pdf?print=true`}
            target="_blank"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs border border-slate-200 dark:border-slate-700 transition-colors"
          >
            Download PDF
          </a>
          <PrintButton />
        </div>
      </div>

      {/* ── A4 INVOICE CARD ── */}
      <div
        id="invoice-print"
        className="print-page-exact w-[210mm] max-w-[210mm] min-h-[297mm] h-[297mm] mx-auto bg-white text-slate-900 shadow-xl rounded-xl overflow-hidden border border-slate-200 flex flex-col justify-between"
        style={{ fontFamily: "'Arial', 'Helvetica', sans-serif" }}
      >

        {/* ── TOP HEADER BAND ── */}
        <div className="bg-[#0B2545] text-white">
          {/* Tricolor bar */}
          <div className="flex h-1.5">
            <div className="flex-1 bg-[#0B2545]" />
            <div className="flex-1 bg-[#C81E27]" />
            <div className="flex-1 bg-[#FBBF24]" />
          </div>

          <div className="px-6 py-4 flex items-start justify-between gap-4">
            {/* School Info with Official Logo */}
            <div className="flex items-center gap-4">
              <div className="w-20 h-14 bg-white/10 p-1 rounded-xl flex items-center justify-center shrink-0 border border-white/20 shadow-sm backdrop-blur-xs">
                <img
                  src="/logo.png"
                  alt="Jay Bhole Motor Driving School Logo"
                  className="w-full h-full object-contain filter drop-shadow"
                />
              </div>
              <div>
                <p className="font-black text-[24px] tracking-[3px] text-white uppercase leading-none">
                  JAY BHOLE
                </p>
                <p className="text-[#FBBF24] font-semibold text-[11px] tracking-[2px] uppercase mt-0.5">
                  Motor Driving School
                </p>
                <div className="mt-2 space-y-0.5 text-[11px] text-white/70">
                  <p>{settings.address}</p>
                  <p>📞 {settings.phone}
                    {settings.email ? ` | ✉ ${settings.email}` : ""}
                  </p>
                  {settings.gstin && <p className="font-mono">GSTIN: {settings.gstin}</p>}
                  {settings.licenceNo && <p className="font-mono">Lic. No: {settings.licenceNo}</p>}
                </div>
              </div>
            </div>

            {/* Invoice Meta */}
            <div className="text-right shrink-0">
              <div className="inline-block border border-[#FBBF24]/50 px-4 py-1 rounded mb-2">
                <p className="text-[#FBBF24] font-bold text-[13px] tracking-widest uppercase">
                  TAX INVOICE
                </p>
              </div>
              <p className="text-white font-black text-lg font-mono">{invoice.invoiceNo}</p>
              <p className="text-white/70 text-[11px] mt-1">
                Date: <span className="text-white font-semibold">{formatDate(invoice.issuedAt)}</span>
              </p>
              <p className="text-white/70 text-[11px]">
                Student ID: <span className="font-mono text-white/90">{student.id.slice(0, 8).toUpperCase()}</span>
              </p>
            </div>
          </div>
        </div>

        {/* ── MIDDLE BODY (Expands to fill available height) ── */}
        <div className="invoice-middle-wrapper relative flex-1 flex flex-col justify-between">
          {/* Authentic Academy Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.04] z-0 overflow-hidden">
            <img
              src="/logo.png"
              alt=""
              className="w-[360px] h-auto object-contain"
            />
          </div>
          {/* ── BILL TO + COURSE DETAILS ── */}
          <div className="grid grid-cols-2 border-b border-slate-200">
          <div className="px-6 py-3 border-r border-slate-200">
            <p className="text-[9px] font-black tracking-[2px] uppercase text-slate-400 mb-1.5">
              BILL TO
            </p>
            <p className="font-bold text-[14px] text-slate-900">{student.fullName}</p>
            <p className="text-[11px] text-slate-600 font-mono mt-0.5">+91 {student.mobile}</p>
            {student.address && (
              <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">{student.address}</p>
            )}
          </div>
          <div className="px-6 py-3">
            <p className="text-[9px] font-black tracking-[2px] uppercase text-slate-400 mb-1.5">
              COURSE DETAILS
            </p>
            <div className="space-y-0.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-500">Course</span>
                <span className="font-semibold text-slate-800">{courseName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Duration</span>
                <span className="font-semibold">{totalDays} Sessions</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Start Date</span>
                <span className="font-semibold">{formatDate(student.startDate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">End Date</span>
                <span className="font-semibold">{formatDate(student.endDate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Time Slot</span>
                <span className="font-mono font-semibold text-[#0B2545]">{student.timeSlot}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── FEE TABLE ── */}
        <div className="px-6 py-3 border-b border-slate-200">
          <p className="text-[9px] font-black tracking-[2px] uppercase text-slate-400 mb-2">
            FEE DESCRIPTION
          </p>
          <table className="w-full text-[11px] border-collapse">
            <thead>
              <tr className="bg-[#0B2545] text-white">
                <th className="text-left py-2 px-3 font-bold tracking-wide rounded-l">DESCRIPTION</th>
                <th className="text-center py-2 px-2 font-bold tracking-wide w-10">QTY</th>
                <th className="text-right py-2 px-2 font-bold tracking-wide w-24">RATE (₹)</th>
                <th className="text-right py-2 px-3 font-bold tracking-wide w-24 rounded-r">AMOUNT (₹)</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="py-2 px-3 text-slate-800">
                  <p className="font-semibold">{courseName}</p>
                  <p className="text-slate-500 text-[10px]">
                    {student.timeSlot} • {formatDate(student.startDate)} to {formatDate(student.endDate)}
                  </p>
                </td>
                <td className="py-2 px-2 text-center font-semibold">1</td>
                <td className="py-2 px-2 text-right font-mono">{student.totalFee.toLocaleString("en-IN")}</td>
                <td className="py-2 px-3 text-right font-mono font-bold">{student.totalFee.toLocaleString("en-IN")}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="bg-slate-50">
                <td colSpan={3} className="py-2 px-3 text-right font-bold text-slate-600 uppercase tracking-wide text-[10px]">
                  TOTAL COURSE FEE
                </td>
                <td className="py-2 px-3 text-right font-mono font-black text-[14px] text-[#0B2545]">
                  {formatINR(student.totalFee)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* ── PAYMENT LEDGER ── */}
        <div className="px-6 py-3 border-b border-slate-200">
          <p className="text-[9px] font-black tracking-[2px] uppercase text-slate-400 mb-2">
            PAYMENT RECEIPT HISTORY
          </p>
          <table className="w-full text-[11px] border-collapse">
            <thead>
              <tr className="bg-slate-100">
                <th className="text-left py-1.5 px-2 font-bold text-slate-600 rounded-l">RECEIPT NO</th>
                <th className="text-center py-1.5 px-2 font-bold text-slate-600">INSTALMENT</th>
                <th className="text-center py-1.5 px-2 font-bold text-slate-600">MODE</th>
                <th className="text-left py-1.5 px-2 font-bold text-slate-600">DATE</th>
                <th className="text-right py-1.5 px-2 font-bold text-slate-600 rounded-r">AMOUNT (₹)</th>
              </tr>
            </thead>
            <tbody>
              {student.payments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-2 px-2 text-center text-slate-400 italic">
                    No payments recorded yet
                  </td>
                </tr>
              ) : (
                student.payments.map((p) => (
                  <tr key={p.id} className="border-b border-slate-100">
                    <td className="py-1.5 px-2 font-mono text-[10px] text-slate-600">{p.receiptNo}</td>
                    <td className="py-1.5 px-2 text-center font-semibold">
                      #{p.sequence}
                      {p.sequence === 1 && (
                        <span className="ml-1 text-[9px] bg-[#0B2545] text-white px-1 rounded">ADV</span>
                      )}
                    </td>
                    <td className="py-1.5 px-2 text-center">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        p.method === "ONLINE"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-emerald-100 text-emerald-700"
                      }`}>
                        {p.method}
                      </span>
                    </td>
                    <td className="py-1.5 px-2 text-slate-600">{formatDate(p.paidAt)}</td>
                    <td className="py-1.5 px-2 text-right font-mono font-bold text-emerald-700">
                      ₹{p.amount.toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ── SUMMARY + SIGNATURE ROW ── */}
        <div className="grid grid-cols-2 gap-0 border-b border-slate-200">
          {/* Left: Summary */}
          <div className="px-6 py-3 border-r border-slate-200">
            <p className="text-[9px] font-black tracking-[2px] uppercase text-slate-400 mb-2">
              PAYMENT SUMMARY
            </p>
            <div className="space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-500">Course Fee</span>
                <span className="font-mono font-semibold">{formatINR(student.totalFee)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Total Paid</span>
                <span className="font-mono font-semibold">−{formatINR(totalPaid)}</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-slate-200 font-bold text-[13px]">
                <span className={balance === 0 ? "text-slate-700" : "text-[#C81E27]"}>
                  Balance Due
                </span>
                <span className={`font-mono ${balance === 0 ? "text-slate-700" : "text-[#C81E27]"}`}>
                  {formatINR(balance)}
                </span>
              </div>
            </div>

            {/* Amount in words */}
            <div className="mt-3 p-2 rounded border border-[#0B2545]/20 bg-[#0B2545]/5">
              <p className="text-[9px] font-bold text-[#0B2545] uppercase tracking-wider">Total Paid In Words:</p>
              <p className="text-[10px] font-semibold text-slate-700 mt-0.5 leading-snug italic">
                {numberToIndianWords(totalPaid)}
              </p>
            </div>

            {/* Status badge */}
            <div className={`mt-2 text-center py-1.5 rounded text-[10px] font-black tracking-widest uppercase ${
              balance === 0
                ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                : "bg-amber-50 text-amber-800 border border-amber-200"
            }`}>
              {balance === 0 ? "✓ FULLY PAID" : `PARTIAL — ₹${balance.toLocaleString("en-IN")} DUE`}
            </div>
          </div>

          {/* Right: T&C + Signature */}
          <div className="px-6 py-3">
            <p className="text-[9px] font-black tracking-[2px] uppercase text-slate-400 mb-2">
              TERMS & CONDITIONS
            </p>
            <ul className="text-[10px] text-slate-500 space-y-0.5 list-disc list-inside leading-snug mb-4">
              <li>Fees once paid are non-refundable.</li>
              <li>Student must attend all assigned sessions.</li>
              <li>Academy timing must be followed strictly.</li>
              <li>This invoice is computer-generated.</li>
            </ul>

            <div className="mt-3 pt-3 border-t border-slate-200">
              <p className="text-[10px] text-slate-400 mb-6">For, <strong className="text-slate-700">Jay Bhole Motor Driving School</strong></p>
              <div className="flex items-end gap-4">
                <div>
                  <div className="h-8 w-28 border-b-2 border-slate-300" />
                  <p className="text-[10px] text-slate-400 mt-1">Academy Stamp & Sign</p>
                </div>
                <div>
                  <div className="h-8 w-28 border-b-2 border-slate-300" />
                  <p className="text-[10px] text-slate-400 mt-1">Authorised Signatory</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* ── END invoice-middle-wrapper ── */}
      </div>

      {/* ── BOTTOM DOCKED FOOTER BLOCK ── */}
      <div>
        {/* ── FOOTER ── */}
        <div className="bg-[#0B2545] text-white/70 text-[10px] px-6 py-2.5 flex items-center justify-between">
          <span>
            {settings.schoolName} • {settings.phone}
            {settings.gstin ? ` • GSTIN: ${settings.gstin}` : ""}
          </span>
          <span className="font-mono text-white/50">
            {invoice.invoiceNo} | {formatDate(invoice.issuedAt)}
          </span>
        </div>

        {/* Bottom tricolor stripe */}
        <div className="flex h-1.5">
          <div className="flex-1 bg-[#FBBF24]" />
          <div className="flex-1 bg-[#C81E27]" />
          <div className="flex-1 bg-[#0B2545]" />
        </div>
      </div>
    </div>
  </>
);
}
