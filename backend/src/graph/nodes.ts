import { resumeAgent } from "../agents/resume.agent.js";
import { jdAgent } from "../agents/jd.agents.js";
import { analysisAgent } from "../agents/analysis.agent.js";
import { graphInputSchema } from "../validation/agent.schemas.js";

export async function resumeNode(state: unknown) {
  const { resumeText } = graphInputSchema.pick({ resumeText: true }).parse(state);
  const resumeProfile = await resumeAgent(resumeText);
  return { resumeProfile };
}

export async function jdNode(state: unknown) {
  const { jobDescription } = graphInputSchema.pick({ jobDescription: true }).parse(state);
  const jobProfile = await jdAgent(jobDescription);
  return { jobProfile };
}

/**
 * Fast direct analysis node that evaluates resume against JD directly.
 */
export async function analysisNode(state: unknown) {
  const { resumeText, jobDescription } = graphInputSchema.parse(state);
  const analysisResult = await analysisAgent(
    resumeText,
    jobDescription,
  );
  return { analysisResult };
}

