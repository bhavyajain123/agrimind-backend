import {z} from "zod";
export const createExpertSchema=z
.object({
    name:z
    .string()
    .trim()
    .min(2,"name must contain atleast 2 characters")
    .max(50, "name cannot exceed 50 characters"),

    email:z
    .string()
    .trim()
    .email("please enter a valid email")
    .transform((email)=> email.toLowerCase()),

    password:z
    .string()
    .min(12,"pas must contain atleast 12 character")
    .max(128, "password cant exceed 128 characters"),

    phone:z
    .string()
    .trim()
    .regex(/^\+?[0-9]{10,15}$/, "Please enter a valid phone number")
    .optional(),
})
.strict();

export const userIdSchema=z
.string()
.regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID");

export const updateUserStatusSchema=z
.object({isActive:z.boolean({
  error:"isActive must be true or false",
    }),
})
.strict();

export const updateUserRoleSchema = z
  .object({
    role: z.enum(["farmer", "expert", "admin"], {
      error: "Invalid user role",
    }),
  })
  .strict();


export const listUsersQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    role: z.enum(["farmer", "expert", "admin"]).optional(),

    isActive: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),

    search: z.string().trim().max(100).optional(),
  })
  .strict();
