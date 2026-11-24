
import { z } from "zod";

const quantitySchema = z.object({
  value: z.number().positive().max(1000000),
  unit: z.enum(["kg","g","litre","ml","bag", "hour", "minute","mm",]),
}).strict();

const activityFields = {
  activityType: z.enum(["fertilizer","irrigation","pesticide","weeding","other",]),

  title: z.string().trim().min(2).max(100),
  productName: z.string().trim().max(100).optional(),
  activityDate: z.coerce.date(),
  quantity: quantitySchema.optional(),
  cost: z.number().min(0).max(100000000).default(0),
  notes: z.string().trim().max(500).optional(),
};

export const createActivitySchema = z.object(activityFields)
  .strict()
  .superRefine((data, ctx) => {
    if (data.activityDate > new Date()) {
      ctx.addIssue({code: "custom",path: ["activityDate"],message: "Activity date cannot be in the future",});
    }

    if (data.activityType === "fertilizer" ||data.activityType === "pesticide" ) {
      if (!data.productName) {
        ctx.addIssue({
          code: "custom",
          path: ["productName"],
          message: "Product name is required for this activity",
        });
      }
    }

    if (data.activityType === "irrigation" && !data.quantity) {
      ctx.addIssue({code: "custom",path: ["quantity"],
        message: "Water quantity is required for irrigation",
      });
    }
  });


export const updateActivitySchema = z.object({
  activityType: activityFields.activityType.optional(),
  title: activityFields.title.optional(),
  productName: activityFields.productName,
  activityDate: activityFields.activityDate.optional(),
  quantity: activityFields.quantity,
  cost: activityFields.cost.optional(),
  notes: activityFields.notes,
})
  .strict()
  .superRefine((data, ctx) => {
    if (data.activityDate && data.activityDate > new Date()) {
      ctx.addIssue({
        code: "custom",
        path: ["activityDate"],
        message: "Activity date cannot be in the future",
      });
    }
  });

export const activityIdSchema = z.string().regex(
  /^[0-9a-fA-F]{24}$/,
  "Invalid activity ID"
);

export const cropIdSchema = z.string().regex(
  /^[0-9a-fA-F]{24}$/,
  "Invalid crop ID"
);
