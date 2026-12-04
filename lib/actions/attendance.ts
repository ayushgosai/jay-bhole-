"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth/session";
import {
  recordAttendanceSchema,
  updateAttendanceSchema,
  deleteAttendanceSchema,
  saveAttendanceSchema,
  AttendanceRowInput,
} from "@/lib/validations/attendance.schema";
import {
  recordStudentAttendance,
  updateStudentAttendance,
  deleteStudentAttendance,
  quickMarkTodayAttendance,
  saveAttendance,
} from "@/lib/services/attendance.service";

/**
 * Record a single attendance session with custom Date & Day
 */
export async function recordAttendanceAction(input: {
  studentId: string;
  date: string | Date;
  dayNumber?: number;
  dayLabel?: string;
  status: "PRESENT" | "ABSENT" | "HOLIDAY";
  remark?: string;
}) {
  try {
    await requireSession();

    const parsed = recordAttendanceSchema.safeParse(input);
    if (!parsed.success) {
      const errorMsg = parsed.error.issues[0]?.message || "Invalid attendance data.";
      return { ok: false, error: errorMsg };
    }

    const attendance = await recordStudentAttendance(parsed.data);

    revalidatePath(`/students/${input.studentId}`);
    revalidatePath(`/students/${input.studentId}/edit`);
    revalidatePath("/students");
    revalidatePath("/dashboard");
    revalidatePath("/attendance");

    return { ok: true, attendance };
  } catch (error: any) {
    return { ok: false, error: error.message || "Failed to record attendance" };
  }
}

/**
 * Update an existing attendance record
 */
export async function updateAttendanceAction(input: {
  attendanceId: string;
  studentId: string;
  date: string | Date;
  dayNumber: number;
  dayLabel?: string;
  status: "PRESENT" | "ABSENT" | "HOLIDAY";
  remark?: string;
}) {
  try {
    await requireSession();

    const parsed = updateAttendanceSchema.safeParse(input);
    if (!parsed.success) {
      const errorMsg = parsed.error.issues[0]?.message || "Invalid update data.";
      return { ok: false, error: errorMsg };
    }

    const attendance = await updateStudentAttendance(parsed.data);

    revalidatePath(`/students/${input.studentId}`);
    revalidatePath(`/students/${input.studentId}/edit`);
    revalidatePath("/students");
    revalidatePath("/dashboard");
    revalidatePath("/attendance");

    return { ok: true, attendance };
  } catch (error: any) {
    return { ok: false, error: error.message || "Failed to update attendance" };
  }
}

/**
 * Delete an attendance record
 */
export async function deleteAttendanceAction(attendanceId: string, studentId: string) {
  try {
    await requireSession();

    const parsed = deleteAttendanceSchema.safeParse({ attendanceId, studentId });
    if (!parsed.success) {
      return { ok: false, error: "Invalid delete parameters." };
    }

    await deleteStudentAttendance(attendanceId, studentId);

    revalidatePath(`/students/${studentId}`);
    revalidatePath(`/students/${studentId}/edit`);
    revalidatePath("/students");
    revalidatePath("/dashboard");
    revalidatePath("/attendance");

    return { ok: true };
  } catch (error: any) {
    return { ok: false, error: error.message || "Failed to delete attendance" };
  }
}

/**
 * Quick mark attendance for today or any date
 */
export async function quickMarkAttendanceAction(
  studentId: string,
  status: "PRESENT" | "ABSENT" | "HOLIDAY",
  remark?: string,
  targetDate?: string | Date
) {
  try {
    await requireSession();

    const date = targetDate ? new Date(targetDate) : new Date();
    await quickMarkTodayAttendance(studentId, status, remark, date);

    revalidatePath("/attendance");
    revalidatePath(`/students/${studentId}`);
    revalidatePath(`/students/${studentId}/edit`);
    revalidatePath("/dashboard");

    return { ok: true };
  } catch (error: any) {
    return { ok: false, error: error.message || "Failed to mark attendance" };
  }
}

/**
 * Legacy bulk attendance save
 */
export async function saveAttendanceAction(
  studentId: string,
  rows: AttendanceRowInput[]
) {
  try {
    await requireSession();

    const parsed = saveAttendanceSchema.safeParse({ studentId, rows });
    if (!parsed.success) {
      return { ok: false, error: "Invalid attendance data." };
    }

    const result = await saveAttendance(studentId, parsed.data.rows);

    revalidatePath(`/students/${studentId}`);
    revalidatePath(`/students/${studentId}/edit`);
    revalidatePath("/students");
    revalidatePath("/dashboard");
    revalidatePath("/attendance");

    return { ok: true, savedCount: result.savedCount };
  } catch (error: any) {
    return { ok: false, error: error.message || "Failed to save attendance" };
  }
}
