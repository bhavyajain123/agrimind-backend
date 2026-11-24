
import {z} from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid purchase ID");

export const createPaymentSchema = z
  .object({purchaseId: objectIdSchema,

    amount: z
      .number()
      .positive("Payment amount must be greater than zero"),

    paymentMethod: z.enum(["cash","upi","bank_transfer","card","other",]),

    paymentDate: z
      .string()
      .datetime()
      .optional(),

    referenceNumber: z
      .string()
      .trim()
      .max(100)
      .optional()
      .default(""),

    notes: z
      .string()
      .trim()
      .max(500)
      .optional()
      .default(""),
  })
  .strict();

export const paymentIdSchema = z.object({
  paymentId: objectIdSchema,
});
export const purchasePaymentParamsSchema = z.object({
  purchaseId: objectIdSchema,
});
