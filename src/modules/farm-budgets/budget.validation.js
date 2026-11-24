
import { z } from "zod";

const categoryBudgetSchema = z.object({
  category: z.enum([
    "seeds",
    "fertilizer",
    "pesticide",
    "irrigation",
    "labour",
    "equipment",
    "transportation",
    "other",
  ]),

  allocatedAmount: z.number().positive(
    "Allocated amount must be greater than zero"
  ),
});


const budgetFieldsSchema = z.object({
  crop: z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid crop ID"
  ),

  totalBudget: z.number().positive(
    "Total budget must be greater than zero"
  ),

  categoryBudgets: z.array(categoryBudgetSchema)
    .max(8, "Maximum 8 budget categories allowed")
    .default([])
    .refine(
      (categories) => {
        const names = categories.map(
          (item) => item.category
        );

        return new Set(names).size === names.length;
      },
      "Duplicate budget categories are not allowed"
    ),

  startDate: z.coerce.date(),

  endDate: z.coerce.date(),

  notes: z.string()
    .trim()
    .max(500, "Notes cannot exceed 500 characters")
    .default(""),
});


export const createBudgetSchema = budgetFieldsSchema.superRefine(
  (data, ctx) => {
    if (data.endDate <= data.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date must be after start date",
      });
    }

    const allocatedTotal = data.categoryBudgets.reduce(
      (sum, item) => sum + item.allocatedAmount,
      0
    );

    if (allocatedTotal > data.totalBudget) {
      ctx.addIssue({
        code: "custom",
        path: ["categoryBudgets"],
        message: "Category allocations cannot exceed total budget",
      });
    }
  }
);


export const updateBudgetSchema = budgetFieldsSchema
  .omit({ crop: true })
  .partial();
