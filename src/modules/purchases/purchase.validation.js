
import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ID");

const purchaseItemSchema = z
  .object({
    inventory: objectIdSchema,

    quantity: z
      .number()
      .positive("Quantity must be greater than zero"),

    unitPrice: z
      .number()
      .min(0, "Unit price cannot be negative"),
  })
  .strict();

export const createPurchaseSchema = z
  .object({
    supplier: objectIdSchema,

    invoiceNumber: z
      .string()
      .trim()
      .max(50)
      .optional(),

    items: z
      .array(purchaseItemSchema)
      .min(1, "At least one purchase item is required"),

    amountPaid: z
      .number()
      .min(0, "Amount paid cannot be negative")
      .optional()
      .default(0),

    paymentMethod: z
      .enum(["cash", "upi", "bank_transfer", "card", "other"])
      .optional(),

    purchaseDate: z
      .string()
      .datetime()
      .optional(),

    notes: z
      .string()
      .trim()
      .max(500)
      .optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.amountPaid <=
      data.items.reduce(
        (sum, item) => sum + item.quantity * item.unitPrice,
        0
      ),
    {
      message: "Amount paid cannot exceed purchase total",
      path: ["amountPaid"],
    }
  );

export const purchaseIdSchema = z.object({
  purchaseId: objectIdSchema,
});

export const purchaseDateRangeSchema = z
  .object({
    startDate: z.string().date("Invalid start date"),

    endDate: z.string().date("Invalid end date"),
  })
  .strict()
  .refine(
    (data) => new Date(data.startDate) <= new Date(data.endDate),
    {
      message: "Start date cannot be after end date",
      path: ["startDate"],
    }
  );
