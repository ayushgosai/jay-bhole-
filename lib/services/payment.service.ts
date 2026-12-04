import { prisma } from "@/lib/prisma";
import { AddPaymentInput } from "@/lib/validations/payment.schema";
import { getFinancialYear } from "@/lib/utils/dates";

export async function addPayment(studentId: string, data: AddPaymentInput) {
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

  const currentPaid = student.payments.reduce((sum, p) => sum + p.amount, 0);
  const outstandingBalance = student.totalFee - currentPaid;

  if (outstandingBalance <= 0) {
    throw new Error("Total course fee has already been fully paid.");
  }

  if (data.amount > outstandingBalance) {
    throw new Error(
      `Payment amount (₹${data.amount}) cannot exceed the pending balance of ₹${outstandingBalance}.`
    );
  }

  const year = getFinancialYear(new Date());
  const paymentCount = await prisma.payment.count();
  const receiptNo = `REC-${year}-${String(paymentCount + 1).padStart(4, "0")}`;
  const nextSequence = student.payments.length + 1;

  return await prisma.$transaction(async (tx) => {
    // 1. Create payment
    const payment = await tx.payment.create({
      data: {
        studentId,
        amount: data.amount,
        method: data.method,
        sequence: nextSequence,
        reference: data.reference?.trim() || null,
        receiptNo,
        paidAt: data.paidAt ? new Date(data.paidAt) : new Date(),
      },
    });

    // 2. Check if student status should become COMPLETED (BR-9)
    const newTotalPaid = currentPaid + data.amount;
    const isBalanceZero = newTotalPaid >= student.totalFee;
    const areAllDaysMarked = student.attendance.every((a) => a.status !== "NOT_MARKED");

    if (isBalanceZero && areAllDaysMarked) {
      await tx.student.update({
        where: { id: studentId },
        data: { status: "COMPLETED" },
      });
    }

    return {
      payment,
      newBalance: Math.max(0, student.totalFee - newTotalPaid),
      receiptNo,
    };
  });
}
