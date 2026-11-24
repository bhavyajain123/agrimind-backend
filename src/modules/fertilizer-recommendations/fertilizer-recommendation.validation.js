
import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ID");

const numericValue = (min, max, minMessage, maxMessage) =>
  z.preprocess(
    (value) => {
      if (value === "" || value === null || value === undefined) {
        return undefined;
      }

      return typeof value === "string" ? Number(value) : value;
    },
    z
      .number({
        error: "Please enter a valid numeric value",
      })
      .min(min, minMessage)
      .max(max, maxMessage)
  );

const nutrientSchema = numericValue(
  0,
  100000,
  "Nutrient value cannot be negative",
  "Nutrient value is too high"
);

const phSchema = numericValue(
  0,
  14,
  "pH cannot be below 0",
  "pH cannot exceed 14"
);

const soilTestSchema = z
  .object({
    nitrogen: nutrientSchema,
    phosphorus: nutrientSchema,
    potassium: nutrientSchema,
    ph: phSchema,
    testedAt: z.coerce.date(),
    nutrientUnit: z.enum(["kg/ha", "mg/kg", "ppm"]),
  })
  .strict();

export const createFertilizerRecommendationSchema = z
  .object({
    farmId: objectIdSchema,
    cropId: objectIdSchema,

    region: z.enum(["Delhi", "Haryana", "Punjab"]),

    soilTest: soilTestSchema,

    growthStage: z.enum([
      "pre_sowing",
      "sowing",
      "vegetative",
      "flowering",
      "fruiting",
      "maturity",
    ]),

    explanation: z.string().trim().max(2000).optional(),
  })
  .strict();

export const fertilizerRecommendationIdSchema = objectIdSchema;
