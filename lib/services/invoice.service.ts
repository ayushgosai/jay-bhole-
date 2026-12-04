import { prisma } from "@/lib/prisma";
import { getFinancialYear } from "@/lib/utils/dates";

export async function getOrCreateInvoice(studentId: string) {
  // Check if invoice already exists
  const existing = await prisma.invoice.findFirst({
    where: { studentId },
    orderBy: { issuedAt: "desc" },
  });

  if (existing) {
    return {
      invoice: existing,
      snapshot: JSON.parse(existing.snapshot),
      isExisting: true,
    };
  }

  // Generate new invoice
  return createInvoiceSnapshot(studentId);
}

export async function regenerateInvoice(studentId: string) {
  return createInvoiceSnapshot(studentId);
}

async function createInvoiceSnapshot(studentId: string) {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: {
      payments: { orderBy: { sequence: "asc" } },
      attendance: true,
    },
  });

  if (!student) {
    throw new Error("Student not found");
  }

  const settings = await prisma.schoolSettings.findUnique({
    where: { id: "singleton" },
  });

  const prefix = settings?.invoicePrefix || "DS";
  const year = getFinancialYear(new Date());

  // Generate next sequential invoice number for this FY
  const invoiceCount = await prisma.invoice.count({
    where: {
      invoiceNo: {
        startsWith: `${prefix}-${year}-`,
      },
    },
  });

  const nextSeq = invoiceCount + 1;
  const invoiceNo = `${prefix}-${year}-${String(nextSeq).padStart(4, "0")}`;

  const totalPaid = student.payments.reduce((sum, p) => sum + p.amount, 0);
  const balance = Math.max(0, student.totalFee - totalPaid);

  const snapshotData = {
    invoiceNo,
    issuedAt: new Date().toISOString(),
    school: {
      name: settings?.schoolName || "DriveSchool Pro Academy",
      address: settings?.address || "",
      phone: settings?.phone || "",
      email: settings?.email || "",
      gstin: settings?.gstin || "",
      licenceNo: settings?.licenceNo || "",
    },
    student: {
      id: student.id,
      fullName: student.fullName,
      name: student.name,
      surname: student.surname,
      mobile: student.mobile,
      address: student.address,
      startDate: student.startDate.toISOString(),
      endDate: student.endDate.toISOString(),
      timeSlot: student.timeSlot,
      courseDays: student.courseDays,
      courseName:
        student.courseDays === "TWENTYONE_DAYS"
          ? "21 Days Complete Driving Training Course"
          : "10 Days Fast-Track Driving Training Course",
    },
    billing: {
      totalFee: student.totalFee,
      totalPaid,
      balance,
      payments: student.payments.map((p) => ({
        sequence: p.sequence,
        amount: p.amount,
        method: p.method,
        receiptNo: p.receiptNo,
        reference: p.reference,
        paidAt: p.paidAt.toISOString(),
      })),
    },
  };

  const invoice = await prisma.invoice.create({
    data: {
      studentId,
      invoiceNo,
      issuedAt: new Date(),
      snapshot: JSON.stringify(snapshotData),
      total: student.totalFee,
      paidAmount: totalPaid,
      balance,
    },
  });

  return {
    invoice,
    snapshot: snapshotData,
    isExisting: false,
  };
}
