import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { title } = await req.json();
  if (!title?.trim()) return NextResponse.json({ error: "Title required" }, { status: 400 });

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const result = await model.generateContent(`
You are an expert technical recruiter. Generate a complete, professional job posting for: "${title}"

Return ONLY a valid JSON object with these exact fields:
{
  "title": "Exact job title",
  "department": "Department name",
  "location": "Remote / City, Country",
  "jobType": "full-time",
  "experienceLevel": "senior",
  "salaryMin": "120000",
  "salaryMax": "160000",
  "description": "3-4 paragraph compelling job description covering the role, team, impact, and what makes it exciting",
  "requirements": "Bullet-point list of requirements (use \\n for newlines, start each with • )",
  "skills": ["Skill1", "Skill2", "Skill3", "Skill4", "Skill5", "Skill6"]
}

Rules:
- jobType must be one of: full-time, part-time, contract, internship
- experienceLevel must be one of: entry, mid, senior, lead, executive
- salaryMin and salaryMax should be numbers as strings (USD annual)
- skills array should have 5-8 relevant technical skills
- Return ONLY the JSON object, no markdown, no code fences`);

    const text = result.response.text();
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON in response");

    const data = JSON.parse(match[0]);
    return NextResponse.json(data);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("Job generation error:", msg);
    return NextResponse.json({ error: "AI generation failed. Fill in the form manually." }, { status: 500 });
  }
}
