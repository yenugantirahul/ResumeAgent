import { model, parseModelJson } from "../config/model.js";
import {
    jobDescriptionSchema,
    jobProfileSchema,
    type JobProfile,
} from "../validation/agent.schemas.js";

export type { JobProfile } from "../validation/agent.schemas.js";

export async function jdAgent(
    desc: string
): Promise<JobProfile> {
    const validatedDescription = jobDescriptionSchema.parse(desc);
    const prompt = `
You are a job description parsing agent.

Your task is to extract structured information from the provided job description.

Return ONLY valid JSON in exactly this format:

{
  "role": "",
  "requiredSkills": [],
  "preferredSkills": [],
  "responsibilities": [],
  "keywords": []
}

Rules:
- Use only information present in the job description.
- Do not invent requirements.
- Do not invent skills.
- Do not perform resume matching.
- Put mandatory skills in "requiredSkills".
- Put optional, preferred, bonus, or nice-to-have skills in "preferredSkills".
- Put major duties in "responsibilities".
- Put important ATS-style technical or role-specific terms in "keywords".
- If the role title is not clearly stated, return an empty string.
- If a section has no information, return an empty array.
- Avoid duplicate values.
- Keep skill names concise.
- Do not include markdown.
- Do not include explanations.
- Return only the JSON object.

Job Description:

${validatedDescription}
`;
    const response = await model.invoke(prompt);

    console.log("[jdAgent] RAW RESPONSE:", response.content);

    try {
        return parseModelJson(response.content, jobProfileSchema);
    } catch (error) {
        console.error("[jdAgent] JSON PARSE FAILED:", response.content, error);
        throw new Error(`JD agent returned invalid JSON: ${error instanceof Error ? error.message : String(error)}`);
    }
}
