
import {z} from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid mongodb id");

export const createCropSaleSchema = z
  .object({crop: objectIdSchema,

    buyerName: z
      .string()
      .trim()
      .min(2, "Buyer name must contain at least 2 characters")
      .max(100),

    quantity: z
      .number()
      .positive("Quantity must be greater than zero"),

    unit: z.enum([
      "kg",
      "quintal",
      "ton",
      "bag",
    ]),

    pricePerUnit: z
      .number()
      .min(0, "Price cannot be negative"),

    saleDate: z
      .string()
      .datetime()
      .optional(),

    notes: z
      .string()
      .trim()
      .max(500)
      .optional()
      .default(""),
  })
  .strict();

export const cropSaleIdSchema = z.object({
  saleId: objectIdSchema,
});
