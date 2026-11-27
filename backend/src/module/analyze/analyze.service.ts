import { createSupabaseAdmin } from "../../config/supabase.js";
import { NotFoundError } from "../../errors/app.error.js";
import { resumeQueue } from "../../queue/resume.queue.js";
import {
  analyzeResumeInputSchema,
  analyzeResumeOutputSchema,
  getResumeByIdInputSchema,
  resumeDetailResponseSchema,
  resumeDetailRowSchema,
  resumeInsertResultSchema,
  resumeJobPayloadSchema,
  resumeListResponseSchema,
  resumeListRowsSchema,
  userIdSchema,
  type AnalyzeResumeInput,
  type AnalyzeResumeOutput,
  type GetResumeByIdInput,
  type ResumeDetailResponse,
  type ResumeListResponse,
} from "./analyze.schema.js";

export class AnalyzeService {
  async analyzeResume(input: AnalyzeResumeInput): Promise<AnalyzeResumeOutput> {
    const validatedInput = analyzeResumeInputSchema.parse(input);
    const supabase = createSupabaseAdmin();

    const { data, error } = await supabase
      .from("resumes")
      .insert({
        user_id: validatedInput.userId,
        file_url: validatedInput.filePath,
        file_name: validatedInput.fileName,
        created_at: new Date().toISOString(),
      })
      .select("id")
      .single();

    if (error) {
      throw new Error(`Failed to create resume row: ${error.message}`);
    }

    const { id: resumeId } = resumeInsertResultSchema.parse(data);
    const jobPayload = resumeJobPayloadSchema.parse({
      resumeId,
      filePath: validatedInput.filePath,
      jobDescription: validatedInput.jobDescription,
    });

    await resumeQueue.add("analyze", jobPayload);

    return analyzeResumeOutputSchema.parse({
      resumeId,
      status: "PENDING",
      message: "Resume analysis started. Poll GET /api/analyze/:id for results.",
    });
  }

  async getResumes(userId: string): Promise<ResumeListResponse> {
    const validatedUserId = userIdSchema.parse(userId);
    const supabase = createSupabaseAdmin();
    const { data, error } = await supabase
      .from("resumes")
      .select(
        "id, file_name, created_at, report(id, status, overall_secore, skill_score)",
      )
      .eq("user_id", validatedUserId)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch resumes: ${error.message}`);
    }

    const rows = resumeListRowsSchema.parse(data ?? []);
    return resumeListResponseSchema.parse(
      rows.map((item) => {
        const report = Array.isArray(item.report) ? item.report[0] : item.report;
        return {
          id: item.id,
          file_name: item.file_name,
          created_at: item.created_at,
          status: report?.status ?? "PENDING",
          overall_score: report?.overall_secore ?? report?.overall_score ?? null,
          skill_score: report?.skill_score ?? null,
        };
      }),
    );
  }

  async getResumeById(input: GetResumeByIdInput): Promise<ResumeDetailResponse> {
    const { userId, id } = getResumeByIdInputSchema.parse(input);
    const supabase = createSupabaseAdmin();
    const { data, error } = await supabase
      .from("resumes")
      .select("*, report(*)")
      .eq("id", id)
      .eq("user_id", userId)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        throw new NotFoundError("Resume not found");
      }
      throw new Error(`Failed to fetch resume: ${error.message}`);
    }

    if (!data) {
      throw new NotFoundError("Resume not found");
    }

    const row = resumeDetailRowSchema.parse(data);
    const report = Array.isArray(row.report) ? row.report[0] : row.report;
    const overallScore =
      report?.overall_secore ?? report?.overall_score ?? 0;

    return resumeDetailResponseSchema.parse({
      id: row.id,
      file_name: row.file_name,
      file_url: row.file_url,
      created_at: row.created_at,
      status: report?.status ?? "PENDING",
      overall_score: overallScore,
      skill_score: report?.skill_score ?? 0,
      matched_skills: report?.matched_skills ?? [],
      missing_skills: report?.missing_skills ?? [],
      match_summary: report?.match_summary ?? report?.summary ?? "",
      suggestions: report?.suggestions ?? [],
      summary: report?.summary ?? "",
      overallScore,
      skillScore: report?.skill_score ?? 0,
      matchedSkills: report?.matched_skills ?? [],
      missingSkills: report?.missing_skills ?? [],
      matchSummary: report?.match_summary ?? report?.summary ?? "",
      improvementSummary: report?.summary ?? "",
    });
  }
}

export const analyzeService = new AnalyzeService();
