
import {z} from "zod";
const expenseCategories = [
  "seeds",
  "fertilizer",
  "pesticide",
  "labour",
  "irrigation",
  "equipment",
  "transportation",
  "maintenance",
  "other",
];

const paymentMethods = ["cash","upi","bank_transfer","card", "other",];

const expenseFieldsSchema = z.object({
  crop: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid crop ID")
    .nullable()
    .optional(),

  farm: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid farm ID")
    .nullable()
    .optional(),

  category: z.enum(expenseCategories),

  title: z
    .string()
    .trim()
    .min(2, "Expense title must contain at least 2 characters")
    .max(150),

  description: z
    .string()
    .trim()
    .max(500)
    .default(""),

  amount: z
    .number()
    .positive("Expense amount must be greater than zero"),

  expenseDate: z.coerce.date(),

  paymentMethod: z
    .enum(paymentMethods)
    .default("cash"),

  notes: z
    .string()
    .trim()
    .max(500)
    .default(""),
});

export const createExpenseSchema = expenseFieldsSchema;

export const updateExpenseSchema = z.object({
  category: z.enum(expenseCategories).optional(),

  title: z
    .string()
    .trim()
    .min(2)
    .max(150)
    .optional(),

  description: z
    .string()
    .trim()
    .max(500)
    .optional(),

  amount: z
    .number()
    .positive("Expense amount must be greater than zero")
    .optional(),

  expenseDate: z.coerce.date().optional(),

  paymentMethod: z.enum(paymentMethods).optional(),

  notes: z
    .string()
    .trim()
    .max(500)
    .optional(),
});
