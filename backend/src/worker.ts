import { env } from "./config/env.js";
import { startResumeWorker } from "./queue/resume.worker.js";

console.log("[worker] Environment validated");
console.log(`  REDIS_URL: ${env.REDIS_URL}`);

const worker = startResumeWorker();

const shutdown = async () => {
  console.log("[worker] Shutting down gracefully...");
  await worker.close();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

console.log("[worker] Resume analysis BullMQ worker is running. Press Ctrl+C to stop.");
