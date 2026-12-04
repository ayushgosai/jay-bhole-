import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import fs from "fs";
import path from "path";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { getSchoolSettings } from "@/lib/services/settings.service";
import { getOrCreateInvoice } from "@/lib/services/invoice.service";
import { formatDate } from "@/lib/utils/dates";
import { numberToIndianWords } from "@/lib/utils/number-to-words";
import { formatINR } from "@/lib/utils/currency";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  const session = await getSession();
  if (!session) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { id } = await params;

  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      payments: { orderBy: { sequence: "asc" } },
      attendance: true,
    },
  });

  if (!student) {
    return new NextResponse("Student not found", { status: 404 });
  }

  const settings = await getSchoolSettings();
  const { invoice } = await getOrCreateInvoice(id);

  const totalPaid = student.payments.reduce((s, p) => s + p.amount, 0);
  const balance = Math.max(0, student.totalFee - totalPaid);
  const totalDays = student.courseDays === "TWENTYONE_DAYS" ? 21 : 10;
  const courseName =
    student.courseDays === "TWENTYONE_DAYS"
      ? "21 Days Complete Driving Course"
      : "10 Days Fast-Track Driving Course";

  let logoBase64 = "";
  try {
    const logoPath = path.join(process.cwd(), "public", "logo.png");
    if (fs.existsSync(logoPath)) {
      logoBase64 = fs.readFileSync(logoPath).toString("base64");
    }
  } catch (err) {
    console.error("Error reading logo for PDF:", err);
  }
  const logoSrc = logoBase64 ? `data:image/png;base64,${logoBase64}` : "/logo.png";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice ${invoice.invoiceNo} - ${student.fullName}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      background: #f1f5f9;
      color: #0f172a;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 11px;
      line-height: 1.35;
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
    }
    @media screen {
      body {
        padding: 20px 0 40px 0;
        background: #e2e8f0;
        min-height: 100vh;
        overflow-y: auto;
      }
      #invoice-doc {
        margin: 15px auto;
        box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.2), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
        border: 1px solid #cbd5e1;
      }
    }
    @media print {
      html, body {
        width: 210mm !important;
        height: 297mm !important;
        max-height: 297mm !important;
        margin: 0 !important;
        padding: 0 !important;
        background: #ffffff !important;
        overflow: hidden !important;
      }
      .no-print {
        display: none !important;
      }
      #invoice-doc {
        width: 210mm !important;
        height: 297mm !important;
        max-height: 297mm !important;
        margin: 0 !important;
        border: none !important;
        box-shadow: none !important;
        overflow: hidden !important;
        page-break-after: avoid !important;
        page-break-before: avoid !important;
        page-break-inside: avoid !important;
      }
    }
    .no-print-bar {
      background: #f8fafc;
      padding: 12px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #cbd5e1;
      font-family: sans-serif;
      max-width: 210mm;
      margin: 0 auto 10px auto;
      border-radius: 8px;
    }
    .print-btn {
      background: #0B2545;
      color: white;
      border: none;
      padding: 8px 20px;
      border-radius: 8px;
      font-weight: bold;
      font-size: 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .print-btn:hover {
      background: #0d2d59;
    }

    #invoice-doc {
      width: 210mm;
      height: 297mm;
      max-height: 297mm;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-sizing: border-box;
      overflow: hidden;
    }

    .tricolor-stripe {
      display: flex;
      height: 6px;
      width: 100%;
    }
    .stripe-navy { flex: 1; background: #0B2545; }
    .stripe-red { flex: 1; background: #C81E27; }
    .stripe-yellow { flex: 1; background: #FBBF24; }

    .header {
      background: #0B2545;
      color: #ffffff;
      padding: 18px 24px 16px 24px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .header-brand-wrap {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .header-logo-box {
      width: 76px;
      height: 50px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 8px;
      padding: 3px;
      flex-shrink: 0;
    }
    .header-logo-img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));
    }
    .pdf-watermark {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 360px;
      opacity: 0.04;
      pointer-events: none;
      z-index: 0;
    }
    .brand-title {
      font-size: 26px;
      font-weight: 900;
      letter-spacing: 3px;
      text-transform: uppercase;
      line-height: 1;
      color: #ffffff;
    }
    .brand-sub {
      color: #FBBF24;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 2px;
      text-transform: uppercase;
      margin-top: 4px;
    }
    .header-details {
      margin-top: 8px;
      font-size: 10px;
      color: rgba(255,255,255,0.8);
      line-height: 1.45;
    }
    .tax-box {
      text-align: right;
    }
    .tax-badge {
      display: inline-block;
      border: 1px solid rgba(251, 191, 36, 0.6);
      padding: 4px 14px;
      border-radius: 4px;
      color: #FBBF24;
      font-weight: bold;
      font-size: 11px;
      letter-spacing: 2px;
      text-transform: uppercase;
      margin-bottom: 6px;
    }
    .invoice-no {
      font-size: 18px;
      font-weight: 900;
      font-family: monospace;
      color: #ffffff;
    }
    .invoice-meta {
      font-size: 10px;
      color: rgba(255,255,255,0.75);
      margin-top: 3px;
    }

    .main-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-sizing: border-box;
    }

    .section-title {
      font-size: 9px;
      font-weight: 900;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: #64748b;
      margin-bottom: 6px;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      border-bottom: 1px solid #e2e8f0;
    }
    .col-left {
      padding: 14px 24px;
      border-right: 1px solid #e2e8f0;
    }
    .col-right {
      padding: 14px 24px;
    }

    .table-container {
      padding: 14px 24px;
      border-bottom: 1px solid #e2e8f0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10.5px;
    }
    th {
      padding: 7px 10px;
      text-align: left;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 1px;
      text-transform: uppercase;
    }
    td {
      padding: 7px 10px;
      border-bottom: 1px solid #f1f5f9;
    }
    .th-dark {
      background: #0B2545;
      color: #ffffff;
    }
    .th-light {
      background: #f1f5f9;
      color: #475569;
    }

    .summary-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      border-bottom: 1px solid #e2e8f0;
    }
    .words-box {
      margin-top: 10px;
      padding: 8px 10px;
      border-radius: 6px;
      background: #f0f7ff;
      border: 1px solid #cbd5e1;
      font-size: 9.5px;
    }
    .status-badge {
      margin-top: 8px;
      text-align: center;
      padding: 6px;
      border-radius: 6px;
      font-weight: 900;
      font-size: 10px;
      letter-spacing: 1.5px;
      text-transform: uppercase;
    }
    .status-paid {
      background: #ecfdf5;
      color: #065f46;
      border: 1px solid #a7f3d0;
    }
    .status-partial {
      background: #fffbeb;
      color: #92400e;
      border: 1px solid #fde68a;
    }

    .footer {
      background: #0B2545;
      color: rgba(255,255,255,0.7);
      font-size: 9.5px;
      padding: 11px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  </style>
</head>
<body>
  <div class="no-print no-print-bar">
    <span style="font-weight: bold; color: #0B2545; font-size: 13px;">JAY BHOLE Motor Driving School — Tax Invoice</span>
    <button class="print-btn" onclick="window.print()">🖨 Print / Save as PDF</button>
  </div>

  <div id="invoice-doc">
    <!-- Top Block: Top Tricolor Stripe + Header -->
    <div class="top-block">
      <div class="tricolor-stripe">
        <div class="stripe-navy"></div>
        <div class="stripe-red"></div>
        <div class="stripe-yellow"></div>
      </div>

      <div class="header">
        <div class="header-brand-wrap">
          <div class="header-logo-box">
            <img class="header-logo-img" src="${logoSrc}" alt="Jay Bhole Logo" />
          </div>
          <div>
            <div class="brand-title">JAY BHOLE</div>
            <div class="brand-sub">Motor Driving School</div>
            <div class="header-details">
              <div>${settings.address}</div>
              <div>📞 ${settings.phone}${settings.email ? ` | ✉ ${settings.email}` : ""}</div>
              ${settings.gstin ? `<div style="font-family: monospace;">GSTIN: ${settings.gstin}</div>` : ""}
              ${settings.licenceNo ? `<div style="font-family: monospace;">Lic. No: ${settings.licenceNo}</div>` : ""}
            </div>
          </div>
        </div>
        <div class="tax-box">
          <div class="tax-badge">TAX INVOICE</div>
          <div class="invoice-no">${invoice.invoiceNo}</div>
          <div class="invoice-meta">Date: <strong style="color: #fff;">${formatDate(invoice.issuedAt)}</strong></div>
          <div class="invoice-meta">Student ID: <span style="font-family: monospace; color: #e2e8f0;">${student.id.slice(0, 8).toUpperCase()}</span></div>
        </div>
      </div>
    </div>

    <!-- Main Body: Expands and Fills available height between header and footer -->
    <div class="main-body" style="position: relative;">
      <img src="${logoSrc}" class="pdf-watermark" alt="" />
      <!-- Bill To + Course Details -->
      <div class="grid-2">
        <div class="col-left">
          <div class="section-title">BILL TO</div>
          <div style="font-size: 14px; font-weight: bold; color: #0f172a;">${student.fullName}</div>
          <div style="font-family: monospace; color: #475569; margin-top: 2px;">+91 ${student.mobile}</div>
          ${student.address ? `<div style="font-size: 10px; color: #64748b; margin-top: 3px;">${student.address}</div>` : ""}
        </div>
        <div class="col-right">
          <div class="section-title">COURSE DETAILS</div>
          <table style="font-size: 10.5px;">
            <tr><td style="color: #64748b; padding: 2.5px 0;">Course:</td><td style="font-weight: bold; text-align: right; padding: 2.5px 0;">${courseName}</td></tr>
            <tr><td style="color: #64748b; padding: 2.5px 0;">Duration:</td><td style="font-weight: bold; text-align: right; padding: 2.5px 0;">${totalDays} Sessions</td></tr>
            <tr><td style="color: #64748b; padding: 2.5px 0;">Start Date:</td><td style="font-weight: bold; text-align: right; padding: 2.5px 0;">${formatDate(student.startDate)}</td></tr>
            <tr><td style="color: #64748b; padding: 2.5px 0;">End Date:</td><td style="font-weight: bold; text-align: right; padding: 2.5px 0;">${formatDate(student.endDate)}</td></tr>
            <tr><td style="color: #64748b; padding: 2.5px 0;">Time Slot:</td><td style="font-weight: bold; text-align: right; font-family: monospace; color: #0B2545; padding: 2.5px 0;">${student.timeSlot}</td></tr>
          </table>
        </div>
      </div>

      <!-- Fee Description -->
      <div class="table-container">
        <div class="section-title">FEE DESCRIPTION</div>
        <table>
          <thead>
            <tr>
              <th class="th-dark" style="border-radius: 4px 0 0 4px;">DESCRIPTION</th>
              <th class="th-dark" style="text-align: center; width: 45px;">QTY</th>
              <th class="th-dark" style="text-align: right; width: 85px;">RATE (₹)</th>
              <th class="th-dark" style="text-align: right; width: 95px; border-radius: 0 4px 4px 0;">AMOUNT (₹)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <div style="font-weight: bold; color: #0f172a;">${courseName}</div>
                <div style="font-size: 9.5px; color: #64748b; margin-top: 2px;">${student.timeSlot} • ${formatDate(student.startDate)} to ${formatDate(student.endDate)}</div>
              </td>
              <td style="text-align: center; font-weight: bold;">1</td>
              <td style="text-align: right; font-family: monospace;">${student.totalFee.toLocaleString("en-IN")}</td>
              <td style="text-align: right; font-family: monospace; font-weight: bold;">${student.totalFee.toLocaleString("en-IN")}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr style="background: #f8fafc;">
              <td colspan="3" style="text-align: right; font-weight: bold; font-size: 10px; color: #475569; letter-spacing: 1px;">TOTAL COURSE FEE:</td>
              <td style="text-align: right; font-family: monospace; font-weight: 900; font-size: 13px; color: #0B2545;">${formatINR(student.totalFee)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <!-- Payment Receipt History -->
      <div class="table-container">
        <div class="section-title">PAYMENT RECEIPT HISTORY</div>
        <table>
          <thead>
            <tr>
              <th class="th-light" style="border-radius: 4px 0 0 4px;">RECEIPT NO</th>
              <th class="th-light" style="text-align: center; width: 80px;">INSTALMENT</th>
              <th class="th-light" style="text-align: center; width: 70px;">MODE</th>
              <th class="th-light">DATE</th>
              <th class="th-light" style="text-align: right; width: 95px; border-radius: 0 4px 4px 0;">AMOUNT (₹)</th>
            </tr>
          </thead>
          <tbody>
            ${student.payments.length === 0 ? `<tr><td colspan="5" style="text-align: center; color: #94a3b8; font-style: italic;">No payments recorded</td></tr>` :
              student.payments.map((p) => `
                <tr>
                  <td style="font-family: monospace; color: #475569;">${p.receiptNo}</td>
                  <td style="text-align: center; font-weight: bold;">
                    #${p.sequence} ${p.sequence === 1 ? `<span style="background: #0B2545; color: #fff; font-size: 8px; padding: 1px 4px; border-radius: 3px; margin-left: 2px;">ADV</span>` : ""}
                  </td>
                  <td style="text-align: center;">
                    <span style="font-weight: bold; font-size: 9px; padding: 2px 6px; border-radius: 4px; background: ${p.method === 'ONLINE' ? '#eff6ff' : '#ecfdf5'}; color: ${p.method === 'ONLINE' ? '#1d4ed8' : '#047857'};">
                      ${p.method}
                    </span>
                  </td>
                  <td style="color: #475569;">${formatDate(p.paidAt)}</td>
                  <td style="text-align: right; font-family: monospace; font-weight: bold; color: #047857;">₹${p.amount.toLocaleString("en-IN")}</td>
                </tr>
              `).join("")
            }
          </tbody>
        </table>
      </div>

      <!-- Summary + Terms & Signatures -->
      <div class="summary-grid">
        <div class="col-left">
          <div class="section-title">PAYMENT SUMMARY</div>
          <div style="font-size: 10.5px;">
            <div style="display: flex; justify-content: space-between; padding: 3px 0;">
              <span style="color: #64748b;">Course Fee</span>
              <span style="font-family: monospace; font-weight: bold;">${formatINR(student.totalFee)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 3px 0; color: #047857;">
              <span>Total Paid</span>
              <span style="font-family: monospace; font-weight: bold;">−${formatINR(totalPaid)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 5px 0 0 0; margin-top: 4px; border-top: 1px solid #e2e8f0; font-weight: bold; font-size: 12px;">
              <span style="color: ${balance === 0 ? '#334155' : '#C81E27'};">Balance Due</span>
              <span style="font-family: monospace; color: ${balance === 0 ? '#334155' : '#C81E27'};">${formatINR(balance)}</span>
            </div>
          </div>

          <div class="words-box">
            <div style="font-size: 8.5px; font-weight: bold; text-transform: uppercase; color: #0B2545;">Total Paid In Words:</div>
            <div style="font-weight: bold; color: #334155; margin-top: 2px; font-style: italic;">${numberToIndianWords(totalPaid)}</div>
          </div>

          <div class="status-badge ${balance === 0 ? 'status-paid' : 'status-partial'}">
            ${balance === 0 ? '✓ FULLY PAID' : `PARTIAL — ₹${balance.toLocaleString('en-IN')} DUE`}
          </div>
        </div>

        <div class="col-right">
          <div class="section-title">TERMS &amp; CONDITIONS</div>
          <ul style="font-size: 9.5px; color: #64748b; padding-left: 14px; line-height: 1.5; margin-bottom: 16px;">
            <li>Fees once paid are non-refundable.</li>
            <li>Student must attend all assigned sessions.</li>
            <li>Academy timing must be followed strictly.</li>
            <li>This invoice is computer-generated.</li>
          </ul>

          <div style="margin-top: 12px; padding-top: 10px; border-top: 1px solid #e2e8f0;">
            <div style="font-size: 9.5px; color: #64748b; margin-bottom: 28px;">
              For, <strong style="color: #0f172a;">Jay Bhole Motor Driving School</strong>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: flex-end;">
              <div>
                <div style="border-bottom: 1.5px solid #cbd5e1; width: 110px;"></div>
                <div style="font-size: 9px; color: #94a3b8; margin-top: 3px;">Academy Stamp &amp; Sign</div>
              </div>
              <div>
                <div style="border-bottom: 1.5px solid #cbd5e1; width: 110px;"></div>
                <div style="font-size: 9px; color: #94a3b8; margin-top: 3px;">Authorised Signatory</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Block: Footer + Bottom Tricolor Stripe (Anchored at exact bottom of A4) -->
    <div class="bottom-block">
      <div class="footer">
        <span>${settings.schoolName} • ${settings.phone}${settings.gstin ? ` • GSTIN: ${settings.gstin}` : ""}</span>
        <span style="font-family: monospace; color: rgba(255,255,255,0.6);">${invoice.invoiceNo} | ${formatDate(invoice.issuedAt)}</span>
      </div>

      <div class="tricolor-stripe">
        <div class="stripe-yellow"></div>
        <div class="stripe-red"></div>
        <div class="stripe-navy"></div>
      </div>
    </div>
  </div>

  <script>
    window.addEventListener('DOMContentLoaded', () => {
      // Auto-trigger print when opened for download
      if (window.location.search.includes('print=true') || window.location.search.includes('autoprint=1')) {
        setTimeout(() => { window.print(); }, 400);
      }
    });
  </script>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `inline; filename="Invoice_${invoice.invoiceNo}_${student.fullName.replace(/\s+/g, "_")}.html"`,
    },
  });
}
