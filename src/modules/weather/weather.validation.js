import {z} from "zod";


export const farmWeatherParamsSchema = z.object({
  farmId: z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid farm ID"
  ),
}).strict();


export const weatherHistoryQuerySchema = z.object({
  startDate: z.string().date("Invalid start date"),
  endDate: z.string().date("Invalid end date"),
  dataType: z.enum(["current", "forecast"]).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),

}).strict().refine(
  (data) => new Date(data.startDate) <= new Date(data.endDate),
  {
    message: "Start date cannot be after end date",
    path: ["startDate"],
  }
);

export default {farmWeatherParamsSchema, weatherHistoryQuerySchema,};
