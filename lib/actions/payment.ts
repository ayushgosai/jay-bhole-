"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth/session";
import { addPaymentSchema, AddPaymentInput } from "@/lib/validations/payment.schema";
import { addPayment } from "@/lib/services/payment.service";

export async function addPaymentAction(studentId: string, input: AddPaymentInput) {
  try {
    await requireSession();

    const parsed = addPaymentSchema.safeParse(input);
    if (!parsed.success) {
      const fieldErrors: Record<string, string[]> = {};
      parsed.error.issues.forEach((err: any) => {
        const path = err.path.join(".");
        if (!fieldErrors[path]) fieldErrors[path] = [];
        fieldErrors[path].push(err.message);
      });
      return { ok: false, error: "Validation failed", fieldErrors };
    }

    const result = await addPayment(studentId, parsed.data);

    revalidatePath("/students");
    revalidatePath(`/students/${studentId}`);
    revalidatePath(`/students/${studentId}/edit`);
    revalidatePath("/dashboard");

    return {
      ok: true,
      receiptNo: result.receiptNo,
      newBalance: result.newBalance,
    };
  } catch (error: any) {
    return { ok: false, error: error.message || "Failed to record payment" };
  }
}
