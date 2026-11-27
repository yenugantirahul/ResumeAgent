import { model } from "../config/model.js";
import { parseModelJson } from "../config/model.js";
import {
  improvementResultSchema,
  jobProfileSchema,
  matchResultSchema,
  resumeProfileSchema,
  type ImprovementResult,
  type JobProfile,
  type MatchResult,
  type ResumeProfile,
} from "../validation/agent.schemas.js";

export type { ImprovementResult } from "../validation/agent.schemas.js";

export async function improvementAgent(
  resumeProfile: ResumeProfile,
  jobProfile: JobProfile,
  matchResult: MatchResult
): Promise<ImprovementResult> {
  const validatedResumeProfile = resumeProfileSchema.parse(resumeProfile);
  const validatedJobProfile = jobProfileSchema.parse(jobProfile);
  const validatedMatchResult = matchResultSchema.parse(matchResult);
  const prompt = `
You are a resume improvement agent.

Return ONLY valid JSON in exactly this shape:

{
  "suggestions": [],
  "summary": ""
}

Rules:
- Use only the provided data.
- Never invent experience, skills, projects, achievements, technologies, or metrics.
- Suggestions must be specific and actionable.
- Do not tell the candidate to falsely claim missing skills.
- If a skill is missing, recommend learning or gaining experience with it.
- Do not include markdown.
- Do not include code fences.
- Do not include explanations before or after the JSON.
- Your entire response must contain one valid JSON object.

Resume Profile:
${JSON.stringify(validatedResumeProfile)}

Job Profile:
${JSON.stringify(validatedJobProfile)}

Match Result:
${JSON.stringify(validatedMatchResult)}
`;

  const response = await model.invoke(prompt);

  console.log("[improvementAgent] RAW RESPONSE:", response.content);

  try {
    return parseModelJson(response.content, improvementResultSchema);
  } catch (error) {
    console.error("[improvementAgent] JSON PARSE FAILED:", response.content, error);
    throw new Error(
      `Improvement agent returned invalid JSON: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}
