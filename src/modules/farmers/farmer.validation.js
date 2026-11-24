
import {z} from "zod";

const addressSchema = z.object({
  village: z.string().trim().max(100).optional(),
  district: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),

  pincode: z
    .string()
    .regex(/^[1-9][0-9]{5}$/, "Invalid Indian pincode")
    .optional(),
}).strict();

export const farmerProfileSchema = z.object({
  address: addressSchema.optional(),

  farmingExperienceYears: z
    .number()
    .int()
    .min(0)
    .max(80)
    .optional(),

  primaryCrops: z
    .array(z.string().trim().min(2).max(50))
    .max(20)
    .optional(),

  bio: z
    .string()
    .trim()
    .max(500)
    .optional(),
}).strict();


export const updateFarmerProfileSchema = farmerProfileSchema;

export const farmerIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid farmer ID");
