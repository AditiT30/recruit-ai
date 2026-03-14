import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const TONE_STYLE: Record<string, string> = {
  formal: "Use formal, precise language. Maintain a professional and structured tone throughout.",
  professional: "Use a professional yet approachable tone. Be clear and direct.",
  friendly: "Use a warm, conversational tone. Be encouraging and put the candidate at ease.",
};

function getFallbackQuestions(role: string, company: string, count: number): string[] {
  const all = [
    `Hi there! Welcome to your screening interview for the ${role} position at ${company}. I'm your AI interviewer today. Could you start by briefly introducing yourself and walking me through your background?`,
    `That's great to hear. Can you tell me about your experience with the core technologies relevant to this role and how you've applied them in past projects?`,
    `Can you walk me through a project you're particularly proud of? What was your specific contribution and what challenges did you overcome?`,
    `How do you approach building scalable and maintainable systems? Can you give a real example from your experience?`,
    `Tell me about a time you had to collaborate closely with a team under tight deadlines. How did you handle any conflicts or blockers that came up?`,
    `Describe a technically challenging problem you encountered recently. How did you diagnose and resolve it?`,
    `How do you stay up to date with new tools, frameworks, and best practices in your field?`,
    `Can you describe your experience working in cross-functional teams? How do you ensure alignment with non-technical stakeholders?`,
    `What does your ideal working environment and team culture look like?`,
    `Tell me about a time you had to learn something new quickly to deliver on a project.`,
    `How do you prioritize tasks when you have multiple competing deadlines?`,
    `What's your approach to giving and receiving feedback on your work?`,
    `Finally, what excites you most about this ${role} opportunity at ${company}, and where do you see yourself growing in this role?`,
  ];
  // Always keep the intro as Q1 and the closing as last
  const middle = all.slice(1, -1);
  const selected = middle.slice(0, Math.max(0, count - 2));
  return [all[0], ...selected, all[all.length - 1]].slice(0, count);
}

export async function POST(req: Request) {
  const {
    role,
    company,
    topics,
    questionCount = 7,
    customPrompt = "",
    agentName = "Alex",
    tone = "professional",
  } = await req.json();

  const toneInstruction = TONE_STYLE[tone] ?? TONE_STYLE.professional;
  const count = Math.min(Math.max(Number(questionCount) || 7, 3), 15);

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `You are ${agentName}, an experienced AI recruiter conducting a voice screening interview. Generate exactly ${count} interview questions for a ${role} position at ${company}. Cover these areas: ${topics.join(", ")}.

Tone & Style: ${toneInstruction}

Requirements:
- Question 1: Warm greeting + ask them to briefly introduce themselves (reference ${agentName} as the interviewer name)
- Questions 2 to ${count - 1}: Technical, role-specific, and behavioral questions relevant to the job
- Question ${count}: Ask about their interest in the role and ${company}

Rules:
- Keep each question concise and conversational (1-2 sentences max)
- Speak naturally as if in a voice call
- Do NOT number the questions
- Return ONLY a valid JSON array of ${count} strings, no markdown, no explanation, no code fences
${customPrompt ? `\nAdditional instructions from the recruiter:\n${customPrompt}` : ""}

Example format: ["Question one text?", "Question two text?"]`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const match = text.match(/\[[\s\S]*\]/);
    if (!match) throw new Error("No JSON array in response");

    const questions: string[] = JSON.parse(match[0]);
    return NextResponse.json({ questions });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn("Gemini unavailable, using fallback questions:", msg);
    return NextResponse.json({
      questions: getFallbackQuestions(role, company, count),
      fallback: true,
    });
  }
}
