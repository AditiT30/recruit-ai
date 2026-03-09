import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

    const allowedTypes = ["application/pdf", "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain"];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: "Only PDF, DOC, DOCX, or TXT files are supported" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: file.type,
          data: base64,
        },
      },
      `You are a resume parser. Extract candidate information from this resume document.
Return ONLY a valid JSON object with these exact fields (use null for missing fields):
{
  "name": "Full Name",
  "email": "email@example.com",
  "phone": "+1234567890",
  "currentRole": "Most recent job title",
  "location": "City, Country",
  "experience": "X years",
  "skills": ["Skill1", "Skill2", "Skill3"],
  "notes": "2-3 sentence professional summary"
}
Return ONLY the JSON object, no markdown, no explanation, no code fences.`,
    ]);

    const text = result.response.text();
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("Could not parse response");

    const data = JSON.parse(match[0]);
    return NextResponse.json(data);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("Resume extraction error:", msg);
    return NextResponse.json({ error: "Failed to extract resume data. Please fill in the form manually." }, { status: 500 });
  }
}
