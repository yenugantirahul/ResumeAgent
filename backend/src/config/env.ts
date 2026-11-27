import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { z } from "zod";
import { formatZodIssues } from "../validation/zod.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, "../..");
const repositoryRoot = path.resolve(backendRoot, "..");

// Load shared configuration first, then allow backend-local files to override it.
const candidatePaths = [
  path.resolve(repositoryRoot, ".env"),
  path.resolve(repositoryRoot, ".env.local"),
  path.resolve(backendRoot, ".env"),
  path.resolve(backendRoot, ".env.local"),
];

for (const envPath of candidatePaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath, override: true, quiet: true });
  }
}

const optionalNonEmptyString = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().trim().min(1).optional(),
);

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65_535).default(5_000),
    FRONTEND_URL: z.string().url().default("http://localhost:3000"),
    SUPABASE_URL: z.string().url(),
    SUPABASE_PUBLISHABLE_KEY: z.string().trim().min(1),
    SUPABASE_SERVICE_ROLE_KEY: z.string().trim().min(1),
    GOOGLE_API_KEY: z.string().trim().min(1),
    GEMINI_MODEL: z.string().trim().min(1).default("gemini-3.5-flash-lite"),
    REDIS_URL: z.string().url().default("redis://localhost:6379"),
    CLERK_PUBLISHABLE_KEY: optionalNonEmptyString,
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: optionalNonEmptyString,
    CLERK_SECRET_KEY: z.string().trim().min(1),
  })
  .superRefine((value, context) => {
    if (!value.CLERK_PUBLISHABLE_KEY && !value.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
      context.addIssue({
        code: "custom",
        path: ["CLERK_PUBLISHABLE_KEY"],
        message:
          "CLERK_PUBLISHABLE_KEY or NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is required",
      });
    }
  });

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  throw new Error(
    `Invalid environment configuration: ${JSON.stringify(formatZodIssues(parsedEnv.error))}`,
  );
}

export const env = parsedEnv.data;
export type Env = z.infer<typeof envSchema>;
