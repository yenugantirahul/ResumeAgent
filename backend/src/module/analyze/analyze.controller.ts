import { getAuth } from "@clerk/express";
import type { Request, Response } from "express";
import { analyzeService } from "./analyze.service.js";
import {
  analyzeResumeBodySchema,
  resumeIdParamsSchema,
  userIdSchema,
} from "./analyze.schema.js";

export class AnalyzeController {
  private getUserId(req: Request): string | null {
    const result = userIdSchema.safeParse(getAuth(req).userId);
    return result.success ? result.data : null;
  }

  analyzeResume = async (req: Request, res: Response): Promise<void> => {
    const userId = this.getUserId(req);
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const body = analyzeResumeBodySchema.parse(req.body);
    const result = await analyzeService.analyzeResume({ userId, ...body });
    res.status(202).json(result);
  };

  getResumes = async (req: Request, res: Response): Promise<void> => {
    const userId = this.getUserId(req);
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const result = await analyzeService.getResumes(userId);
    res.status(200).json(result);
  };

  getResumeById = async (req: Request, res: Response): Promise<void> => {
    const userId = this.getUserId(req);
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const { id } = resumeIdParamsSchema.parse(req.params);
    const result = await analyzeService.getResumeById({ userId, id });
    res.status(200).json(result);
  };
}

export const analyzeController = new AnalyzeController();
