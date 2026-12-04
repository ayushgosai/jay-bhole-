import { z } from "zod";

export const addPaymentSchema = z.object({
  amount: z
    .coerce
    .number()
    .int("Amount must be a whole number")
    .positive("Amount must be greater than zero"),
  method: z.enum(["ONLINE", "OFFLINE"], {
    message: "Please select payment method",
  }),
  paidAt: z.coerce.date({
    message: "Please enter a valid payment date",
  }),
  reference: z.string().max(60, "Reference note cannot exceed 60 characters").optional(),
});

export type AddPaymentInput = z.infer<typeof addPaymentSchema>;
