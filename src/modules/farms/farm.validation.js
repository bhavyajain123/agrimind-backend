import {z} from "zod";
const farmLocationSchema = z.object({
  village: z.string().trim().max(100).optional(),
  district: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  pincode:z
    .string()
    .regex(/^[1-9][0-9]{5}$/, "Invalid Indian pincode")
    .optional(),

  coordinates: z.object({
    latitude: z.number().min(-90).max(90).optional(),

    longitude: z.number().min(-180).max(180).optional(),
  }).strict().optional(),
}).strict();

export const createFarmSchema = z.object({
  farmName: z.string().trim().min(2).max(100),

  location: farmLocationSchema.optional(),

  landArea: z.object({
    value: z.number().positive().max(100000),
    unit: z.enum(["acre", "hectare"]),
  }).strict(),

  ownershipType: z
    .enum(["owned", "leased", "shared"])
    .optional(),

  soilType: z
    .enum([ "alluvial", "black", "red","laterite","desert","mountain","clayey","sandy","loamy","other",]) .optional(),

  soilPH: z.number().min(0).max(14).optional(),

  irrigationSource: z
    .enum(["rainfed","borewell","canal","river","pond","drip","sprinkler","other",]).optional(),
}).strict();

export const updateFarmSchema = z.object({
  farmName: z.string().trim().min(2).max(100).optional(),
  location: farmLocationSchema.optional(),
  landArea: z.object({
    value: z.number().positive().max(100000),
    unit: z.enum(["acre", "hectare"]),
  }).strict().optional(),

  ownershipType: z
    .enum(["owned", "leased", "shared"])
    .optional(),

  soilType: z
    .enum(["alluvial","black","red","laterite","desert","mountain","clayey","sandy","loamy","other", ]).optional(),

  soilPH: z.number().min(0).max(14).optional(),
  irrigationSource: z
    .enum(["rainfed","borewell","canal", "river","pond","drip","sprinkler","other", ]).optional(),
}).strict();

export const farmIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid farm ID");
