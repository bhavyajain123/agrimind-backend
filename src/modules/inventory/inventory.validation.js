
import {z} from "zod";

const categories = ["seed","fertilizer","pesticide","equipment","tool","other",];
const units = [ "kg","g","litre","ml","bag","packet", "piece","ton",];
const optionalDate = z.coerce.date().nullable().optional();

export const createInventorySchema = z
  .object({
    itemName: z.string().trim().min(2).max(100),
    category: z.enum(categories),
    brand: z.string().trim().max(100).nullable().optional(),
    unit: z.enum(units),
    currentStock: z.number().min(0).max(100000000),

    minimumStock: z.number().min(0).max(100000000),
    unitPurchasePrice: z.number().min(0).max(100000000).default(0),

    supplierName: z.string().trim().max(100).nullable().optional(),
    purchaseDate: optionalDate,
    expiryDate: optionalDate,

    notes: z.string().trim().max(500).optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.purchaseDate &&data.expiryDate && data.expiryDate < data.purchaseDate) {
      ctx.addIssue({code: "custom",path: ["expiryDate"], message: "Expiry date cannot be before purchase date",});
    }
  });

export const updateInventorySchema = z
  .object({
    itemName: z.string().trim().min(2).max(100).optional(),

    category: z.enum(categories).optional(),
    brand: z.string().trim().max(100).nullable().optional(),
    unit: z.enum(units).optional(),
    minimumStock: z.number().min(0).max(100000000).optional(),
    unitPurchasePrice: z.number().min(0).max(100000000).optional(),
    supplierName: z.string().trim().max(100).nullable().optional(),
    purchaseDate: optionalDate,

    expiryDate: optionalDate,

    notes: z.string().trim().max(500).optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.purchaseDate &&data.expiryDate && data.expiryDate < data.purchaseDate ) {
      ctx.addIssue({code: "custom",path: ["expiryDate"],message: "Expiry date cannot be before purchase date", });
    }
  });

export const inventoryIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid inventory ID");
