
import { z } from "zod";

export const cropRecommendationSchema = z.object({
    N: z.number().min(0).max(200),
    P: z.number().min(0).max(200),
    K: z.number().min(0).max(200),

    temperature: z.number().min(-10).max(60),
    humidity: z.number().min(0).max(100),
    ph: z.number().min(0).max(14),
    rainfall: z.number().min(0).max(5000),
}).strict();
