import { Redis } from "ioredis";
import { env } from "../config/env.js";

export const redisConnection = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
});

redisConnection.on("connect", () => console.log("[redis] Connected"));
redisConnection.on("error", (error: Error) =>
  console.error("[redis] Error:", error.message),
);
