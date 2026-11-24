
import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .email("Please enter a valid email address")
  .transform((email) => email.toLowerCase());


export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters")
      .max(50, "Name cannot exceed 50 characters"),

    email: emailSchema,

    password: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .max(128, "Password cannot exceed 128 characters"),

    phone: z
      .string()
      .trim()
     .regex(/^\+?[0-9]{10,15}$/, "Please enter a valid phone number")
      .optional(),
  })
  .strict();

export const loginSchema = z
  .object({
    email: emailSchema,

    password: z
      .string()
      .min(1, "Password is required")
      .max(128, "Invalid password"),
  })
  .strict();


export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters")
      .max(50, "Name cannot exceed 50 characters")
      .optional(),

    phone: z
      .string()
      .trim()
    .regex(/^\+?[0-9]{10,15}$/, "Please enter a valid phone number")
      .nullable()
      .optional(),

    profileImage: z
      .string()
      .url("Please provide a valid profile image URL")
      .nullable()
      .optional(),
  })
  .strict();
export const firebaseSyncSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters")
      .max(50, "Name cannot exceed 50 characters")
      .optional(),

    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9]{10,15}$/, "Please enter a valid phone number")
      .optional(),

    existingPassword: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .max(128, "Invalid password")
      .optional(),
  })
  .strict();
