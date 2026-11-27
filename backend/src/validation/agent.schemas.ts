import { z } from "zod";

export const resumeTextSchema = z
  .string()
  .trim()
  .min(1, "Resume text is empty")
  .max(4_000, "Resume text exceeds 4000 characters");

export const jobDescriptionSchema = z
  .string()
  .trim()
  .min(1, "Job description is empty")
  .max(50_000, "Job description exceeds 50000 characters");

const shortText = z.string().trim().max(5_000);
const stringList = z.array(z.string().trim().min(1).max(500)).max(200);

export const resumeProfileSchema = z.object({
  skills: stringList,
  experience: z
    .array(
      z.object({
        company: shortText,
        role: shortText,
        description: shortText,
      }),
    )
    .max(100),
  projects: z
    .array(
      z.object({
        name: shortText,
        technologies: stringList,
        description: shortText,
      }),
    )
    .max(100),
  education: z
    .array(
      z.object({
        institution: shortText,
        degree: shortText,
      }),
    )
    .max(100),
});

export type ResumeProfile = z.infer<typeof resumeProfileSchema>;

export const jobProfileSchema = z.object({
  role: shortText,
  requiredSkills: stringList,
  preferredSkills: stringList,
  responsibilities: stringList,
  keywords: stringList,
});

export type JobProfile = z.infer<typeof jobProfileSchema>;

const scoreSchema = z.number().int().min(0).max(100);

export const matchResultSchema = z.object({
  overallScore: scoreSchema,
  skillScore: scoreSchema,
  matchedSkills: stringList,
  missingSkills: stringList,
  summary: shortText,
});

export type MatchResult = z.infer<typeof matchResultSchema>;

export const improvementResultSchema = z.object({
  suggestions: stringList,
  summary: shortText,
});

export type ImprovementResult = z.infer<typeof improvementResultSchema>;

export const analysisResultSchema = z.object({
  overallScore: scoreSchema,
  skillScore: scoreSchema,
  matchedSkills: stringList,
  missingSkills: stringList,
  matchSummary: shortText,
  suggestions: stringList,
  improvementSummary: shortText,
});

export type AnalysisResult = z.infer<typeof analysisResultSchema>;

export const graphInputSchema = z.object({
  resumeText: resumeTextSchema,
  jobDescription: jobDescriptionSchema,
});

