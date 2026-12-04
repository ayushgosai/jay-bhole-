import { prisma } from "@/lib/prisma";
import { StudentInput, UpdateStudentInput } from "@/lib/validations/student.schema";
import { addDays, startOfDay, getFinancialYear } from "@/lib/utils/dates";

export async function getStudents(params?: {
  search?: string;
  courseFilter?: string;
  paymentStatus?: string;
}) {
  const { search, courseFilter, paymentStatus } = params || {};

  const whereClause: any = {};

  if (search && search.trim() !== "") {
    const q = search.trim();
    whereClause.OR = [
      { fullName: { contains: q } },
      { mobile: { contains: q } },
    ];
  }

  if (courseFilter && courseFilter !== "ALL") {
    whereClause.courseDays = courseFilter;
  }

  const students = await prisma.student.findMany({
    where: whereClause,
    include: {
      payments: {
        orderBy: { sequence: "asc" },
      },
      attendance: {
        orderBy: { dayNumber: "asc" },
      },
      invoices: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // Calculate computed fields (paid, balance, attendance attended/total, paymentStatus)
  const mapped = students.map((s) => {
    const totalPaid = s.payments.reduce((acc, p) => acc + p.amount, 0);
    const balance = Math.max(0, s.totalFee - totalPaid);
    const attendedDays = s.attendance.filter(
      (a) => a.status === "PRESENT" || a.status === "HOLIDAY"
    ).length;
    const totalDays = s.courseDays === "TWENTYONE_DAYS" ? 21 : 10;
    const isPaid = balance === 0;

    let computedPaymentStatus: "PAID" | "PARTIAL" = isPaid ? "PAID" : "PARTIAL";

    return {
      ...s,
      totalPaid,
      balance,
      attendedDays,
      totalDays,
      computedPaymentStatus,
    };
  });

  if (paymentStatus && paymentStatus !== "ALL") {
    return mapped.filter((s) => s.computedPaymentStatus === paymentStatus);
  }

  return mapped;
}

export async function getStudentById(id: string) {
  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      payments: {
        orderBy: { sequence: "asc" },
      },
      attendance: {
        orderBy: { date: "asc" },
      },
      invoices: {
        orderBy: { issuedAt: "desc" },
      },
    },
  });

  if (!student) return null;

  const totalPaid = student.payments.reduce((acc, p) => acc + p.amount, 0);
  const balance = Math.max(0, student.totalFee - totalPaid);
  const totalDays = student.courseDays === "TWENTYONE_DAYS" ? 21 : 10;

  const presentCount = student.attendance.filter((a) => a.status === "PRESENT").length;
  const absentCount = student.attendance.filter((a) => a.status === "ABSENT").length;
  const holidayCount = student.attendance.filter((a) => a.status === "HOLIDAY").length;
  const remainingCount = Math.max(0, totalDays - presentCount);

  return {
    ...student,
    totalPaid,
    balance,
    totalDays,
    stats: {
      present: presentCount,
      absent: absentCount,
      holiday: holidayCount,
      remaining: remainingCount,
      notMarked: remainingCount,
      attended: presentCount,
      percentage: Math.min(100, Math.round((presentCount / totalDays) * 100)),
    },
  };
}

export async function getStudentByMobile(mobile: string) {
  return prisma.student.findUnique({
    where: { mobile },
  });
}

export async function createStudent(data: StudentInput) {
  // Check unique mobile
  const existing = await getStudentByMobile(data.mobile);
  if (existing) {
    throw new Error(`A student with mobile number ${data.mobile} already exists: ${existing.fullName}`);
  }

  // Fetch Settings for Fee
  const settings = await prisma.schoolSettings.findUnique({
    where: { id: "singleton" },
  });

  let feeConfig = { TEN_DAYS: 1500, TWENTYONE_DAYS: 2500 };
  if (settings?.feeConfig) {
    try {
      feeConfig = JSON.parse(settings.feeConfig);
    } catch {}
  }

  const courseDaysCount = data.courseDays === "TWENTYONE_DAYS" ? 21 : 10;
  const totalFee =
    data.courseDays === "TWENTYONE_DAYS" ? feeConfig.TWENTYONE_DAYS : feeConfig.TEN_DAYS;

  // Validate initial payment amount
  if (data.paymentAmount > totalFee) {
    throw new Error(`Initial payment cannot exceed the total fee of ₹${totalFee}`);
  }

  const sDate = startOfDay(new Date(data.startDate));
  const eDate = addDays(sDate, courseDaysCount - 1);

  // Generate unique receipt number for payment #1
  const year = getFinancialYear(new Date());
  const paymentCount = await prisma.payment.count();
  const receiptNo = `REC-${year}-${String(paymentCount + 1).padStart(4, "0")}`;

  return await prisma.$transaction(async (tx) => {
    const name = (data.name || data.fullName.split(" ")[0] || "Student").trim();
    const surname = (data.surname || data.fullName.split(" ").slice(1).join(" ") || "").trim();
    const fullName = (data.fullName || `${name} ${surname}`).trim();

    // 1. Create Student
    const student = await tx.student.create({
      data: {
        name,
        surname,
        fullName,
        mobile: data.mobile.trim(),
        address: data.address?.trim() || null,
        startDate: sDate,
        endDate: eDate,
        timeSlot: data.timeSlot,
        courseDays: data.courseDays,
        totalFee,
        status: "ONGOING",
      },
    });

    // 2. Create Payment #1 (Advance / first installment)
    await tx.payment.create({
      data: {
        studentId: student.id,
        amount: data.paymentAmount,
        method: data.paymentMethod,
        sequence: 1,
        receiptNo,
        reference: "Registration Advance",
        paidAt: new Date(),
      },
    });

    return student;
  });
}

export async function updateStudent(id: string, data: UpdateStudentInput) {
  const existing = await prisma.student.findUnique({
    where: { id },
    include: { attendance: true, payments: true },
  });

  if (!existing) {
    throw new Error("Student not found");
  }

  // Check mobile uniqueness if changed
  if (data.mobile !== existing.mobile) {
    const mobileExists = await prisma.student.findUnique({
      where: { mobile: data.mobile },
    });
    if (mobileExists && mobileExists.id !== id) {
      throw new Error(`Mobile number ${data.mobile} is already registered to another student.`);
    }
  }

  const newStartDate = startOfDay(new Date(data.startDate));
  const newCourseDaysCount = data.courseDays === "TWENTYONE_DAYS" ? 21 : 10;
  const newEndDate = addDays(newStartDate, newCourseDaysCount - 1);

  return await prisma.$transaction(async (tx) => {
    const name = (data.name || data.fullName.split(" ")[0] || existing.name).trim();
    const surname = (data.surname || data.fullName.split(" ").slice(1).join(" ") || existing.surname).trim();
    const fullName = (data.fullName || `${name} ${surname}`).trim();

    // 1. Update basic info
    const updated = await tx.student.update({
      where: { id },
      data: {
        name,
        surname,
        fullName,
        mobile: data.mobile.trim(),
        address: data.address?.trim() || null,
        startDate: newStartDate,
        endDate: newEndDate,
        timeSlot: data.timeSlot,
        courseDays: data.courseDays,
      },
    });

    return updated;
  });
}

export async function deleteStudent(id: string) {
  return prisma.student.delete({
    where: { id },
  });
}
