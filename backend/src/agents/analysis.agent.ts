import { model, parseModelJson } from "../config/model.js";
import {
  analysisResultSchema,
  graphInputSchema,
  type AnalysisResult,
} from "../validation/agent.schemas.js";

export type { AnalysisResult } from "../validation/agent.schemas.js";

/**
 * High-speed single-shot agent that analyzes resume against JD directly
 * in one LLM call, reducing analysis latency to ~1-2 seconds.
 */
export async function analysisAgent(
  resumeText: string,
  jobDescription: string,
): Promise<AnalysisResult> {
  const validatedInput = graphInputSchema.parse({ resumeText, jobDescription });
  const prompt = `You are an expert ATS resume analyst.
Compare the following resume directly against the job description.

Evaluate:
1. overallScore (integer 0-100): Overall match score.
2. skillScore (integer 0-100): Technical / role skill alignment score.
3. matchedSkills (array of strings): Skills in BOTH resume and job requirements.
4. missingSkills (array of strings): Required/preferred skills in job missing from resume.
5. matchSummary (string): 1-2 concise sentences describing overall fit.
6. suggestions (array of 3-5 strings): High-impact, actionable steps to improve the match.
7. improvementSummary (string): 1 concise sentence summarizing key advice.

Return ONLY valid JSON matching this exact structure with no markdown or code blocks:
{
  "overallScore": 0,
  "skillScore": 0,
  "matchedSkills": [],
  "missingSkills": [],
  "matchSummary": "",
  "suggestions": [],
  "improvementSummary": ""
}

Resume:
${validatedInput.resumeText}

Job Description:
${validatedInput.jobDescription}
`;

  const response = await model.invoke(prompt);

  try {
    return parseModelJson(response.content, analysisResultSchema);
  } catch (error) {
    console.error(
      "[analysisAgent] JSON PARSE FAILED:",
      response.content,
      error,
    );
    throw new Error(
      `Analysis agent returned invalid JSON: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

