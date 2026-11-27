import {
  healthResponseSchema,
  type HealthResponse,
} from "./health.schema.js";

export class HealthService {
  getHealth(): HealthResponse {
    return healthResponseSchema.parse({ status: "ok" });
  }
}

export const healthService = new HealthService();

