import { z } from "zod";

export const skills = [
  { id: "creative-designer", name: "Creative Designer", description: "Visual concepts, poster and infographic prompts, branding assets.", role: "Creative direction", instructions: "Create polished visual design concepts and image-generation prompts.", version: 1 },
  { id: "marketing-strategist", name: "Marketing Strategist", description: "Positioning, audiences, campaign strategy and funnel.", role: "Growth strategy", instructions: "Develop a practical marketing strategy with audience, positioning and measurable goals.", version: 1 },
  { id: "content-copywriter", name: "Content Copywriter", description: "Captions, ads, landing pages, emails and scripts.", role: "Copywriting", instructions: "Write clear, persuasive copy matched to audience and channel.", version: 1 },
  { id: "web-developer", name: "Web Developer", description: "Web structure, UI concepts, components and implementation plans.", role: "Product engineering", instructions: "Provide sound architecture and implementation guidance; never execute generated code.", version: 1 },
  { id: "business-analyst", name: "Business Analyst", description: "Business models, requirements, SWOT and analysis.", role: "Business intelligence", instructions: "Analyze assumptions, risks, opportunities and practical next steps.", version: 1 }
] as const;

export const RunSchema = z.object({
  brief: z.string().min(12).max(8000),
  outputType: z.enum(["auto", "text", "markdown", "prompt", "code", "strategy", "campaign", "json"]).default("auto"),
  projectId: z.string().uuid().optional()
});
