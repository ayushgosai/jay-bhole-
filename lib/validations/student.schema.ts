import { z } from "zod";

export const studentSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(40, "Name cannot exceed 40 characters")
    .regex(/^[A-Za-z\s]+$/, "Name must contain letters and spaces only"),
  surname: z
    .string()
    .min(2, "Surname must be at least 2 characters")
    .max(40, "Surname cannot exceed 40 characters")
    .regex(/^[A-Za-z\s]+$/, "Surname must contain letters and spaces only"),
  fullName: z
    .string()
    .min(3, "Full Name must be at least 3 characters")
    .max(80, "Full Name cannot exceed 80 characters"),
  mobile: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Mobile must be a valid 10-digit number starting with 6, 7, 8, or 9"),
  address: z.string().max(250, "Address cannot exceed 250 characters").optional(),
  startDate: z.coerce.date({
    message: "Please select a valid start date",
  }),
  timeSlot: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Please select a valid time slot (HH:MM)"),
  courseDays: z.enum(["TEN_DAYS", "TWENTYONE_DAYS"], {
    message: "Please select a course duration",
  }),
  paymentMethod: z.enum(["ONLINE", "OFFLINE"], {
    message: "Please select a payment method",
  }),
  paymentAmount: z.coerce
    .number()
    .int("Amount must be an integer")
    .positive("Payment amount must be greater than 0"),
});

export const updateStudentSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(40, "Name cannot exceed 40 characters")
    .regex(/^[A-Za-z\s]+$/, "Name must contain letters and spaces only"),
  surname: z
    .string()
    .min(2, "Surname must be at least 2 characters")
    .max(40, "Surname cannot exceed 40 characters")
    .regex(/^[A-Za-z\s]+$/, "Surname must contain letters and spaces only"),
  fullName: z
    .string()
    .min(3, "Full Name must be at least 3 characters")
    .max(80, "Full Name cannot exceed 80 characters"),
  mobile: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Mobile must be a valid 10-digit number starting with 6, 7, 8, or 9"),
  address: z.string().max(250, "Address cannot exceed 250 characters").optional(),
  startDate: z.coerce.date({
    message: "Please select a valid start date",
  }),
  timeSlot: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Please select a valid time slot (HH:MM)"),
  courseDays: z.enum(["TEN_DAYS", "TWENTYONE_DAYS"], {
    message: "Please select a course duration",
  }),
});

export type StudentInput = z.infer<typeof studentSchema>;
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;
