import { model, parseModelJson } from "../config/model.js";
import {
  jobProfileSchema,
  matchResultSchema,
  resumeProfileSchema,
  type JobProfile,
  type MatchResult,
  type ResumeProfile,
} from "../validation/agent.schemas.js";

export type { MatchResult } from "../validation/agent.schemas.js";

export async function matchingAgent(
  resumeProfile: ResumeProfile,
  jobProfile: JobProfile
): Promise<MatchResult> {
  const validatedResumeProfile = resumeProfileSchema.parse(resumeProfile);
  const validatedJobProfile = jobProfileSchema.parse(jobProfile);
  const response = await model.invoke(`
You are a resume-to-job matching agent.

Return ONLY valid JSON in this format:

{
  "overallScore": 0,
  "skillScore": 0,
  "matchedSkills": [],
  "missingSkills": [],
  "summary": ""
}

Rules:
- Scores must be between 0 and 100.
- Use only information from the provided profiles.
- Do not invent skills.
- matchedSkills must exist in both profiles.
- missingSkills must come from the job requirements but be absent from the resume.
- Keep summary concise.
- Do not include markdown.

Resume Profile:
${JSON.stringify(validatedResumeProfile)}

Job Profile:
${JSON.stringify(validatedJobProfile)}
`);

  console.log("[matchingAgent] RAW RESPONSE:", response.content);

  try {
    return parseModelJson(response.content, matchResultSchema);
  } catch (error) {
    console.error("[matchingAgent] JSON PARSE FAILED:", response.content, error);
    throw new Error(`Matching agent returned invalid JSON: ${error instanceof Error ? error.message : String(error)}`);
  }
}
