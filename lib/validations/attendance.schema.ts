import { z } from "zod";

export const recordAttendanceSchema = z.object({
  studentId: z.string().min(1, "Student ID is required"),
  date: z.coerce.date(),
  dayNumber: z.coerce.number().int().positive().default(1),
  dayLabel: z.string().max(50).optional(),
  status: z.enum(["PRESENT", "ABSENT", "HOLIDAY"]).default("PRESENT"),
  remark: z.string().max(200, "Remark cannot exceed 200 characters").optional(),
});

export const updateAttendanceSchema = z.object({
  attendanceId: z.string().min(1, "Attendance ID is required"),
  studentId: z.string().min(1, "Student ID is required"),
  date: z.coerce.date(),
  dayNumber: z.coerce.number().int().positive(),
  dayLabel: z.string().max(50).optional(),
  status: z.enum(["PRESENT", "ABSENT", "HOLIDAY"]),
  remark: z.string().max(200, "Remark cannot exceed 200 characters").optional(),
});

export const deleteAttendanceSchema = z.object({
  attendanceId: z.string().min(1, "Attendance ID is required"),
  studentId: z.string().min(1, "Student ID is required"),
});

// Legacy backward-compatible schema for any existing bulk saves
export const attendanceRowSchema = z.object({
  date: z.coerce.date(),
  dayNumber: z.coerce.number().int().positive(),
  status: z.enum(["PRESENT", "ABSENT", "HOLIDAY", "NOT_MARKED"]),
  remark: z.string().max(200).optional(),
});

export const saveAttendanceSchema = z.object({
  studentId: z.string().min(1),
  rows: z.array(attendanceRowSchema),
});

export type RecordAttendanceInput = z.infer<typeof recordAttendanceSchema>;
export type UpdateAttendanceInput = z.infer<typeof updateAttendanceSchema>;
export type DeleteAttendanceInput = z.infer<typeof deleteAttendanceSchema>;
export type AttendanceRowInput = z.infer<typeof attendanceRowSchema>;
export type SaveAttendanceInput = z.infer<typeof saveAttendanceSchema>;
