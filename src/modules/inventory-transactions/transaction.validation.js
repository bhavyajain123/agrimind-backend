
import { z } from "zod";
const units = ["kg","g","litre", "ml","bag","packet","piece","ton",];

const baseTransactionFields = {
  quantity: z.number().positive().max(100000000),
  unitPrice: z.number().min(0).max(100000000).default(0),
  purpose: z.string().trim().max(200).optional(),

  crop: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid crop ID")
    .nullable()
    .optional(),

  notes: z.string().trim().max(500).optional(),
  transactionDate: z.coerce.date().optional(),
};

export const stockInSchema = z
  .object({
    ...baseTransactionFields,
    quantity: baseTransactionFields.quantity,
  })
  .strict();

export const stockOutSchema = z
  .object({
    ...baseTransactionFields,
    quantity: baseTransactionFields.quantity,
  })
  .strict();


export const stockAdjustmentSchema = z
  .object({
    newStock: z.number().min(0).max(100000000),
    purpose: z.string().trim().min(2).max(200),
    notes: z.string().trim().max(500).optional(),

    transactionDate: z.coerce.date().optional(),
  })
  .strict();
export const transactionInventoryIdSchema = z
    .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid inventory ID");

export const transactionIdSchema = z
    .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid transaction ID");
