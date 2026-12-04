"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth/session";
import {
  schoolSettingsSchema,
  changePasswordSchema,
  SchoolSettingsInput,
  ChangePasswordInput,
} from "@/lib/validations/settings.schema";
import {
  updateSchoolSettings,
  changeAdminPassword,
  exportAllDatabaseData,
} from "@/lib/services/settings.service";

export async function updateSettingsAction(input: SchoolSettingsInput) {
  try {
    await requireSession();

    const parsed = schoolSettingsSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: "Validation failed. Please check form fields." };
    }

    await updateSchoolSettings(parsed.data);

    revalidatePath("/settings");
    revalidatePath("/students");
    revalidatePath("/dashboard");

    return { ok: true };
  } catch (error: any) {
    return { ok: false, error: error.message || "Failed to update settings" };
  }
}

export async function changePasswordAction(input: ChangePasswordInput) {
  try {
    const session = await requireSession();

    const parsed = changePasswordSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    await changeAdminPassword(session.username, parsed.data.currentPassword, parsed.data.newPassword);

    return { ok: true };
  } catch (error: any) {
    return { ok: false, error: error.message || "Failed to change password" };
  }
}

export async function exportDatabaseAction() {
  try {
    await requireSession();
    const data = await exportAllDatabaseData();
    return { ok: true, data };
  } catch (error: any) {
    return { ok: false, error: error.message || "Failed to export data" };
  }
}
