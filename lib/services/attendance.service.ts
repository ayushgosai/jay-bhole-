import { prisma } from "@/lib/prisma";
import {
  AttendanceRowInput,
  RecordAttendanceInput,
  UpdateAttendanceInput,
} from "@/lib/validations/attendance.schema";
import { startOfDay } from "@/lib/utils/dates";

/**
 * Record a single attendance session for a student with custom Date & Day.
 */
export async function recordStudentAttendance(input: RecordAttendanceInput) {
  const { studentId, date, status, remark } = input;

  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: {
      attendance: true,
      payments: true,
    },
  });

  if (!student) {
    throw new Error("Student not found");
  }

  const sessionDate = startOfDay(new Date(date));

  // Determine day number (if provided use it, otherwise count existing + 1)
  let dayNumber = input.dayNumber;
  if (!dayNumber || dayNumber <= 0) {
    dayNumber = student.attendance.length + 1;
  }

  // Format remark if custom dayLabel is supplied
  let finalRemark = remark?.trim() || null;
  if (input.dayLabel && input.dayLabel.trim() && !input.dayLabel.includes(`Day ${dayNumber}`)) {
    finalRemark = finalRemark
      ? `[${input.dayLabel.trim()}] ${finalRemark}`
      : `[${input.dayLabel.trim()}]`;
  }

  // Upsert attendance entry for (studentId, date)
  const attendance = await prisma.attendance.upsert({
    where: {
      studentId_date: {
        studentId,
        date: sessionDate,
      },
    },
    update: {
      dayNumber,
      status,
      remark: finalRemark,
    },
    create: {
      studentId,
      date: sessionDate,
      dayNumber,
      status,
      remark: finalRemark,
    },
  });

  // Re-check student completion status
  const totalPaid = student.payments.reduce((sum, p) => sum + p.amount, 0);
  const isZeroBalance = totalPaid >= student.totalFee;
  const targetDays = student.courseDays === "TWENTYONE_DAYS" ? 21 : 10;
  const presentCount =
    student.attendance.filter((a) => a.status === "PRESENT" && a.id !== attendance.id).length +
    (status === "PRESENT" ? 1 : 0);

  if (isZeroBalance && presentCount >= targetDays) {
    await prisma.student.update({
      where: { id: studentId },
      data: { status: "COMPLETED" },
    });
  }

  return attendance;
}

/**
 * Update an existing attendance entry by ID.
 */
export async function updateStudentAttendance(input: UpdateAttendanceInput) {
  const { attendanceId, date, dayNumber, status, remark, dayLabel } = input;

  const sessionDate = startOfDay(new Date(date));

  let finalRemark = remark?.trim() || null;
  if (dayLabel && dayLabel.trim() && !dayLabel.includes(`Day ${dayNumber}`)) {
    finalRemark = finalRemark
      ? `[${dayLabel.trim()}] ${finalRemark}`
      : `[${dayLabel.trim()}]`;
  }

  return prisma.attendance.update({
    where: { id: attendanceId },
    data: {
      date: sessionDate,
      dayNumber,
      status,
      remark: finalRemark,
    },
  });
}

/**
 * Delete an attendance entry by ID.
 */
export async function deleteStudentAttendance(attendanceId: string, studentId: string) {
  return prisma.attendance.delete({
    where: {
      id: attendanceId,
    },
  });
}

/**
 * Get attendance roster for any selected date (defaults to today).
 */
export async function getAttendanceRosterForDate(targetDate: Date = new Date()) {
  const dayStart = startOfDay(new Date(targetDate));

  // Fetch all ongoing students
  const students = await prisma.student.findMany({
    where: {
      status: "ONGOING",
    },
    include: {
      attendance: {
        orderBy: { date: "desc" },
      },
    },
    orderBy: { timeSlot: "asc" },
  });

  return students.map((s) => {
    const todayAtt = s.attendance.find(
      (a) => startOfDay(new Date(a.date)).getTime() === dayStart.getTime()
    );
    const attendedCount = s.attendance.filter(
      (a) => a.status === "PRESENT" || a.status === "HOLIDAY"
    ).length;
    const totalDays = s.courseDays === "TWENTYONE_DAYS" ? 21 : 10;

    return {
      studentId: s.id,
      fullName: s.fullName,
      mobile: s.mobile,
      timeSlot: s.timeSlot,
      courseDays: s.courseDays,
      totalDays,
      attendedCount,
      todayAttendance: todayAtt
        ? {
            id: todayAtt.id,
            status: todayAtt.status,
            dayNumber: todayAtt.dayNumber,
            remark: todayAtt.remark,
          }
        : null,
    };
  });
}

/**
 * Quick mark attendance for today or any date
 */
export async function quickMarkTodayAttendance(
  studentId: string,
  status: "PRESENT" | "ABSENT" | "HOLIDAY",
  remark?: string,
  targetDate: Date = new Date()
) {
  const sessionDate = startOfDay(new Date(targetDate));

  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: { attendance: true },
  });

  if (!student) throw new Error("Student not found");

  const existingOnDate = student.attendance.find(
    (a) => startOfDay(new Date(a.date)).getTime() === sessionDate.getTime()
  );

  const dayNumber = existingOnDate ? existingOnDate.dayNumber : student.attendance.length + 1;

  return prisma.attendance.upsert({
    where: {
      studentId_date: {
        studentId,
        date: sessionDate,
      },
    },
    update: {
      status,
      remark: remark || null,
    },
    create: {
      studentId,
      date: sessionDate,
      dayNumber,
      status,
      remark: remark || null,
    },
  });
}

// Legacy helper for backward compatibility
export async function getTodayAttendanceRoster() {
  return getAttendanceRosterForDate(new Date());
}

export async function saveAttendance(studentId: string, rows: AttendanceRowInput[]) {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: { payments: true },
  });

  if (!student) throw new Error("Student not found");

  let savedCount = 0;
  for (const r of rows) {
    if (r.status === "NOT_MARKED") continue;
    const rowDate = startOfDay(new Date(r.date));
    await prisma.attendance.upsert({
      where: {
        studentId_date: {
          studentId,
          date: rowDate,
        },
      },
      update: {
        status: r.status,
        remark: r.remark?.trim() || null,
      },
      create: {
        studentId,
        date: rowDate,
        dayNumber: r.dayNumber,
        status: r.status,
        remark: r.remark?.trim() || null,
      },
    });
    savedCount++;
  }

  return { savedCount };
}
