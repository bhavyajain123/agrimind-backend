
import {z} from "zod";
const cultivatedAreaSchema = z.object({
  value: z.number().positive().max(100000),
  unit: z.enum(["acre", "hectare"]),
}).strict();

const cropFields = {
  cropName: z.string().trim().min(2).max(100),
  variety: z.string().trim().max(100).optional(),
  season: z.enum(["kharif", "rabi", "zaid", "perennial"]),
  sowingDate: z.coerce.date(),
  expectedHarvestDate: z.coerce.date(),
  cultivatedArea: cultivatedAreaSchema,
  status: z.enum(["planned", "sown","growing","harvested","failed",]),
  actualHarvestDate: z.coerce.date().nullable().optional(),
  notes: z.string().trim().max(500).optional(),
};

export const createCropSchema = z.object(cropFields)
  .strict()
  .superRefine((data, ctx) => {
    if (data.expectedHarvestDate <= data.sowingDate) {
      ctx.addIssue({
        code: "custom",
        path: ["expectedHarvestDate"],
        message: "Expected harvest date must be after sowing date",
      });
    }

    if (data.actualHarvestDate &&data.actualHarvestDate < data.sowingDate) {
      ctx.addIssue({code: "custom",path: ["actualHarvestDate"],message: "Actual harvest date cannot be before sowing date",});
    }
  });

export const updateCropSchema = z.object({
  cropName: cropFields.cropName.optional(),
  variety: cropFields.variety,
  season: cropFields.season.optional(),
  sowingDate: cropFields.sowingDate.optional(),
  expectedHarvestDate: cropFields.expectedHarvestDate.optional(),
  cultivatedArea: cropFields.cultivatedArea.optional(),
  status: cropFields.status.optional(),
  actualHarvestDate: cropFields.actualHarvestDate,
  notes: cropFields.notes,
})
  .strict()
  .superRefine((data, ctx) => {
    if (
      data.sowingDate &&
      data.expectedHarvestDate &&
      data.expectedHarvestDate <= data.sowingDate
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["expectedHarvestDate"],
        message: "Expected harvest date must be after sowing date",
      });
    }

    if (
      data.sowingDate &&
      data.actualHarvestDate &&
      data.actualHarvestDate < data.sowingDate
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["actualHarvestDate"],
        message: "Actual harvest date cannot be before sowing date",
      });
    }
  });

export const cropIdSchema = z.string().regex(
  /^[0-9a-fA-F]{24}$/,
  "Invalid crop ID"
);
export const farmIdSchema = z.string().regex(
  /^[0-9a-fA-F]{24}$/,
  "Invalid farm ID"
);
