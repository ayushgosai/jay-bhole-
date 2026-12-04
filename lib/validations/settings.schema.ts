import { z } from "zod";

export const schoolSettingsSchema = z.object({
  schoolName: z.string().min(2, "School name is required").max(100),
  address: z.string().min(5, "Address is required").max(250),
  phone: z.string().min(7, "Phone number is required").max(30),
  email: z.string().email("Please enter a valid email").optional().or(z.literal("")),
  gstin: z.string().max(25).optional().or(z.literal("")),
  licenceNo: z.string().max(40).optional().or(z.literal("")),
  invoicePrefix: z.string().min(1, "Invoice prefix is required").max(10),
  feeTenDays: z.coerce.number().int().positive("10 Days fee must be positive"),
  feeTwentyOneDays: z.coerce.number().int().positive("21 Days fee must be positive"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(6, "New password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match",
    path: ["confirmPassword"],
  });

export type SchoolSettingsInput = z.infer<typeof schoolSettingsSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
