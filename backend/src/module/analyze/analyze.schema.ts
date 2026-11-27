import { z } from "zod";

const requiredText = (field: string, maxLength: number) =>
  z
    .string({ error: `${field} must be a string` })
    .trim()
    .min(1, `${field} is required`)
    .max(maxLength, `${field} must be at most ${maxLength} characters`);

export const userIdSchema = requiredText("userId", 255);

export const analyzeResumeBodySchema = z
  .object({
    filePath: requiredText("filePath", 2_048),
    fileName: requiredText("fileName", 255),
    jobDescription: requiredText("jobDescription", 50_000),
  })
  .strict();

export type AnalyzeResumeBody = z.infer<typeof analyzeResumeBodySchema>;

export const resumeIdParamsSchema = z
  .object({
    id: z.coerce
      .number({ error: "id must be a number" })
      .int("id must be an integer")
      .positive("id must be positive")
      .safe("id is outside the supported range"),
  })
  .strict();

export type ResumeIdParams = z.infer<typeof resumeIdParamsSchema>;

export const analyzeResumeInputSchema = analyzeResumeBodySchema.extend({
  userId: userIdSchema,
});

export type AnalyzeResumeInput = z.infer<typeof analyzeResumeInputSchema>;

export const getResumeByIdInputSchema = resumeIdParamsSchema.extend({
  userId: userIdSchema,
});

export type GetResumeByIdInput = z.infer<typeof getResumeByIdInputSchema>;

export const resumeJobPayloadSchema = z
  .object({
    resumeId: z.number().int().positive().safe(),
    filePath: requiredText("filePath", 2_048),
    jobDescription: requiredText("jobDescription", 50_000),
  })
  .strict();

export type ResumeJobPayload = z.infer<typeof resumeJobPayloadSchema>;

export const resumeInsertResultSchema = z.object({
  id: z.number().int().positive().safe(),
});

export const analyzeResumeOutputSchema = z.object({
  resumeId: z.number().int().positive().safe(),
  status: z.literal("PENDING"),
  message: z.string().min(1),
});

export type AnalyzeResumeOutput = z.infer<typeof analyzeResumeOutputSchema>;

const nullableScoreSchema = z.number().min(0).max(100).nullable().optional();

const reportSummarySchema = z
  .object({
    status: z.enum(["PENDING", "COMPLETED", "FAILED"]).optional(),
    overall_secore: nullableScoreSchema,
    overall_score: nullableScoreSchema,
    skill_score: nullableScoreSchema,
  })
  .nullable();

export const resumeListRowsSchema = z.array(
  z.object({
    id: z.number().int().positive().safe(),
    file_name: z.string(),
    created_at: z.string(),
    report: z.union([reportSummarySchema, z.array(reportSummarySchema)]).optional(),
  }),
);

export const resumeListResponseSchema = z.array(
  z.object({
    id: z.number().int().positive().safe(),
    file_name: z.string(),
    created_at: z.string(),
    status: z.enum(["PENDING", "COMPLETED", "FAILED"]),
    overall_score: nullableScoreSchema,
    skill_score: nullableScoreSchema,
  }),
);

export type ResumeListResponse = z.infer<typeof resumeListResponseSchema>;

const reportDetailSchema = z
  .object({
    status: z.enum(["PENDING", "COMPLETED", "FAILED"]).optional(),
    overall_secore: nullableScoreSchema,
    overall_score: nullableScoreSchema,
    skill_score: nullableScoreSchema,
    matched_skills: z.array(z.string()).nullish(),
    missing_skills: z.array(z.string()).nullish(),
    match_summary: z.string().nullish(),
    suggestions: z.array(z.string()).nullish(),
    summary: z.string().nullish(),
  })
  .nullable();

export const resumeDetailRowSchema = z.object({
  id: z.number().int().positive().safe(),
  file_name: z.string(),
  file_url: z.string(),
  created_at: z.string(),
  report: z.union([reportDetailSchema, z.array(reportDetailSchema)]).optional(),
});

export const resumeDetailResponseSchema = z.object({
  id: z.number().int().positive().safe(),
  file_name: z.string(),
  file_url: z.string(),
  created_at: z.string(),
  status: z.enum(["PENDING", "COMPLETED", "FAILED"]),
  overall_score: z.number().min(0).max(100),
  skill_score: z.number().min(0).max(100),
  matched_skills: z.array(z.string()),
  missing_skills: z.array(z.string()),
  match_summary: z.string(),
  suggestions: z.array(z.string()),
  summary: z.string(),
  overallScore: z.number().min(0).max(100),
  skillScore: z.number().min(0).max(100),
  matchedSkills: z.array(z.string()),
  missingSkills: z.array(z.string()),
  matchSummary: z.string(),
  improvementSummary: z.string(),
});

export type ResumeDetailResponse = z.infer<typeof resumeDetailResponseSchema>;

