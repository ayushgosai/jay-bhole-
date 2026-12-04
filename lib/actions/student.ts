"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth/session";
import {
  studentSchema,
  updateStudentSchema,
  StudentInput,
  UpdateStudentInput,
} from "@/lib/validations/student.schema";
import {
  createStudent,
  updateStudent,
  deleteStudent,
} from "@/lib/services/student.service";

export async function createStudentAction(input: StudentInput) {
  try {
    await requireSession();

    const parsed = studentSchema.safeParse(input);
    if (!parsed.success) {
      const fieldErrors: Record<string, string[]> = {};
      parsed.error.issues.forEach((err: any) => {
        const path = err.path.join(".");
        if (!fieldErrors[path]) fieldErrors[path] = [];
        fieldErrors[path].push(err.message);
      });
      return { ok: false, error: "Validation failed", fieldErrors };
    }

    const student = await createStudent(parsed.data);

    revalidatePath("/students");
    revalidatePath("/dashboard");
    revalidatePath("/attendance");

    return { ok: true, studentId: student.id };
  } catch (error: any) {
    return { ok: false, error: error.message || "Failed to create student" };
  }
}

export async function updateStudentAction(id: string, input: UpdateStudentInput) {
  try {
    await requireSession();

    const parsed = updateStudentSchema.safeParse(input);
    if (!parsed.success) {
      const fieldErrors: Record<string, string[]> = {};
      parsed.error.issues.forEach((err: any) => {
        const path = err.path.join(".");
        if (!fieldErrors[path]) fieldErrors[path] = [];
        fieldErrors[path].push(err.message);
      });
      return { ok: false, error: "Validation failed", fieldErrors };
    }

    await updateStudent(id, parsed.data);

    revalidatePath("/students");
    revalidatePath(`/students/${id}`);
    revalidatePath(`/students/${id}/edit`);
    revalidatePath("/dashboard");
    revalidatePath("/attendance");

    return { ok: true };
  } catch (error: any) {
    return { ok: false, error: error.message || "Failed to update student" };
  }
}

export async function deleteStudentAction(id: string) {
  try {
    await requireSession();
    await deleteStudent(id);

    revalidatePath("/students");
    revalidatePath("/dashboard");
    revalidatePath("/attendance");

    return { ok: true };
  } catch (error: any) {
    return { ok: false, error: error.message || "Failed to delete student" };
  }
}
