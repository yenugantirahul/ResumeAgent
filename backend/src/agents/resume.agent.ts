import { model, parseModelJson } from "../config/model.js";
import {
  resumeProfileSchema,
  resumeTextSchema,
  type ResumeProfile,
} from "../validation/agent.schemas.js";

export type { ResumeProfile } from "../validation/agent.schemas.js";


export async function resumeAgent(
  resumeText: string
): Promise<ResumeProfile> {
  const validatedResumeText = resumeTextSchema.parse(resumeText);
  const prompt = `
You are a resume parsing agent.

Your task is to extract structured information from the resume.

Return ONLY valid JSON.

Use exactly this shape:

{
  "skills": [],
  "experience": [
    {
      "company": "",
      "role": "",
      "description": ""
    }
  ],
  "projects": [
    {
      "name": "",
      "technologies": [],
      "description": ""
    }
  ],
  "education": [
    {
      "institution": "",
      "degree": ""
    }
  ]
}

Rules:
- Use only information present in the resume.
- Never invent skills.
- Never invent companies.
- Never invent projects.
- Never invent experience.
- Never invent education.
- If a section has no information, return an empty array.
- Do not include markdown.
- Do not include \`\`\`json.
- Do not include explanations.
- Return only the JSON object.

Resume:

${validatedResumeText}
`;

  const response = await model.invoke(prompt);

  console.log("[resumeAgent] RAW RESPONSE:", response.content);

  try {
    return parseModelJson(response.content, resumeProfileSchema);
  } catch (error) {
    console.error("[resumeAgent] JSON PARSE FAILED:", response.content, error);
    throw new Error(`Resume agent returned invalid JSON: ${error instanceof Error ? error.message : String(error)}`);
  }
}
