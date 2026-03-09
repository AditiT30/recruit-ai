import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

function getFallbackQuestions(role: string, company: string): string[] {
  return [
    `Hi there! Welcome to your screening interview for the ${role} position at ${company}. I'm your AI interviewer today. Could you start by briefly introducing yourself and walking me through your background?`,
    `That's great to hear. Can you tell me about your experience with the core technologies relevant to this role and how you've applied them in past projects?`,
    `Can you walk me through a project you're particularly proud of? What was your specific contribution and what challenges did you overcome?`,
    `How do you approach building scalable and maintainable systems? Can you give a real example from your experience?`,
    `Tell me about a time you had to collaborate closely with a team under tight deadlines. How did you handle any conflicts or blockers that came up?`,
    `Describe a technically challenging problem you encountered recently. How did you diagnose and resolve it?`,
    `Finally, what excites you most about this ${role} opportunity at ${company}, and where do you see yourself growing in this role?`,
  ];
}

export async function POST(req: Request) {
  const { role, company, topics } = await req.json();

  // Try Gemini first
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `You are an experienced technical recruiter conducting a voice screening interview. Generate exactly 7 interview questions for a ${role} position at ${company}. Cover these areas: ${topics.join(", ")}.

Requirements:
- Question 1: Warm greeting + ask them to briefly introduce themselves
- Questions 2-5: Technical and role-specific questions relevant to the job
- Question 6: Behavioral question (e.g. a challenge they faced)
- Question 7: Ask about their interest in the role and the company

Rules:
- Keep each question concise and conversational (1-2 sentences max)
- Speak naturally as if in a voice call
- Do NOT number the questions
- Return ONLY a valid JSON array of 7 strings, no markdown, no explanation, no code fences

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

    // Fallback: return pre-written questions so the interview still works
    return NextResponse.json({ questions: getFallbackQuestions(role, company), fallback: true });
  }
}
