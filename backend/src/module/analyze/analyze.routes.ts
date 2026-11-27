import { Router } from "express";
import { analyzeController } from "./analyze.controller.js";
import { validateBody, validateParams } from "../../validation/middleware.js";
import {
  analyzeResumeBodySchema,
  resumeIdParamsSchema,
} from "./analyze.schema.js";

const router = Router();

router.post(
  "/",
  validateBody(analyzeResumeBodySchema),
  analyzeController.analyzeResume,
);
router.get("/", analyzeController.getResumes);
router.get(
  "/:id",
  validateParams(resumeIdParamsSchema),
  analyzeController.getResumeById,
);

export default router;
