import OpenAI from "openai";
import { skills } from "./skills";

export async function runAgency(brief: string, outputType: string) {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const response = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: `You are Agency Manager for Abu Mumtaz AI. Choose relevant skills from this registry: ${JSON.stringify(skills)}. Create an execution plan and structured response with title, summary, selectedSkills (IDs), plan (array), deliverables (array with title,type,content,skillId), qualityReview. Do not claim external actions. User output type: ${outputType}.` },
      { role: "user", content: brief }
    ]
  });
  const parsed = JSON.parse(response.choices[0]?.message.content || "{}");
  if (!Array.isArray(parsed.deliverables) || !Array.isArray(parsed.plan)) throw new Error("AI response did not match the expected structure");
  return parsed;
}
