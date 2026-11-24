
import { z } from "zod";
const phoneSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number");

const addressSchema = z
  .object({
    village: z.string().trim().max(100).optional(),
    district: z.string().trim().max(100).optional(),
    state: z.string().trim().max(100).optional(),
    pincode: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Pincode must be 6 digits")
      .optional()
      .or(z.literal("")),
  })
  .strict();

const supplierFields = {
  supplierName: z.string().trim().min(2).max(100),
  companyName: z.string().trim().max(150).optional(),
  phone: phoneSchema,
  email: z
    .string()
    .trim()
    .email("Enter a valid email")
    .optional()
    .or(z.literal("")),
  address: addressSchema.optional(),
  suppliedCategories: z
    .array(
      z.enum(["seed","fertilizer","pesticide","equipment", "tool","other", ])
    )
    .optional(),
  notes: z.string().trim().max(500).optional(),
};

export const createSupplierSchema = z
  .object(supplierFields)
  .strict();

export const updateSupplierSchema = z
  .object({
    supplierName: supplierFields.supplierName.optional(),
    companyName: supplierFields.companyName,
    phone: supplierFields.phone.optional(),
    email: supplierFields.email,
    address: supplierFields.address,
    suppliedCategories: supplierFields.suppliedCategories,
    notes: supplierFields.notes,
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required for update"
  );

export const supplierIdSchema = z.object({
  supplierId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid supplier ID"),
});
