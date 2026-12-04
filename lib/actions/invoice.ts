"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth/session";
import { getOrCreateInvoice, regenerateInvoice } from "@/lib/services/invoice.service";

export async function getOrCreateInvoiceAction(studentId: string) {
  try {
    await requireSession();
    const result = await getOrCreateInvoice(studentId);
    return { ok: true, data: result };
  } catch (error: any) {
    return { ok: false, error: error.message || "Failed to load invoice" };
  }
}

export async function regenerateInvoiceAction(studentId: string) {
  try {
    await requireSession();
    const result = await regenerateInvoice(studentId);
    revalidatePath(`/students/${studentId}/invoice`);
    return { ok: true, data: result };
  } catch (error: any) {
    return { ok: false, error: error.message || "Failed to regenerate invoice" };
  }
}
