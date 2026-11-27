import type { Request, Response } from "express";
import { healthService } from "./health.service.js";

export class HealthController {
  getHealth = (_req: Request, res: Response): void => {
    res.status(200).json(healthService.getHealth());
  };
}

export const healthController = new HealthController();
