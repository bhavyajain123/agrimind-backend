
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const environmentSchema = z.object({
  PORT: z.coerce.number().default(5000),

  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  MONGODB_URI: z
    .string()
    .min(1, "MongoDB connection URL is required"),

  JWT_SECRET: z
    .string()
    .min(32, "JWT secret must contain at least 32 characters"),

  JWT_EXPIRES_IN: z.string().default("1d"),

  CLIENT_URL: z
    .string()
    .url("Client URL must be a valid URL")
    .default("http://localhost:5173"),

  AI_SERVICE_URL: z
    .string()
    .url("AI service URL must be a valid URL")
    .default("http://127.0.0.1:8000"),

  // Optional: only the AI farm assistant needs these.
  GEMINI_API_KEY: z.string().trim().optional(),
  GEMINI_MODEL: z.string().trim().min(1).default("gemini-flash-latest"),

  FIREBASE_PROJECT_ID: z
    .string()
    .min(1, "Firebase project ID is required"),

  FIREBASE_CLIENT_EMAIL: z
    .string()
    .email("Invalid Firebase client email"),

  FIREBASE_PRIVATE_KEY: z
    .string()
    .min(1, "Firebase private key is required"),
});

const parsedEnvironment = environmentSchema.safeParse(process.env);

if (!parsedEnvironment.success) {
  console.error("Environment configuration validation failed");
  console.error(
    JSON.stringify(z.treeifyError(parsedEnvironment.error), null, 2)
  );

  process.exit(1);
}

const env = parsedEnvironment.data;

export default env;
