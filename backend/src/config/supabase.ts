import { createClient } from "@supabase/supabase-js";
import type { Request } from "express";
import { z } from "zod";
import { env } from "./env.js";

const bearerTokenSchema = z
  .string()
  .regex(/^Bearer\s+\S+$/, "Authorization must use a Bearer token")
  .transform((value) => value.replace(/^Bearer\s+/, ""));

export function createSupabaseClient(req: Request) {
  const token = bearerTokenSchema.parse(req.headers.authorization);

  return createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    accessToken: async () => token,
  });
}

export function createSupabaseAdmin() {
  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
}
