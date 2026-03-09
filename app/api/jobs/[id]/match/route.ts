import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { jobs, candidates } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { GoogleGenerativeAI } from "@google/generative-ai";

function parseSkills(raw: string | null): string[] {
  if (!raw) return [];
  try { return JSON.parse(raw); }
  catch { return raw.split(",").map((s) => s.trim()).filter(Boolean); }
}

// Simple keyword-based fallback scoring (no AI needed)
function scoreCandidate(candidate: { name: string; currentRole: string | null; experience: string | null; skills: string | null; notes: string | null }, job: { title: string; description: string | null; requirements: string | null; skills: string | null; experienceLevel: string | null }): number {
  const jobSkills = parseSkills(job.skills).map((s) => s.toLowerCase());
  const candidateSkills = parseSkills(candidate.skills).map((s) => s.toLowerCase());
  const jobText = `${job.title} ${job.description ?? ""} ${job.requirements ?? ""}`.toLowerCase();
  const candidateText = `${candidate.currentRole ?? ""} ${candidate.experience ?? ""} ${candidate.notes ?? ""}`.toLowerCase();

  // Skill overlap
  const matchedSkills = jobSkills.filter((s) => candidateSkills.includes(s) || candidateText.includes(s));
  const skillScore = jobSkills.length > 0 ? (matchedSkills.length / jobSkills.length) * 60 : 30;

  // Role keyword match
  const roleWords = job.title.toLowerCase().split(/\s+/);
  const roleMatch = roleWords.filter((w) => w.length > 3 && candidateText.includes(w)).length;
  const roleScore = Math.min(roleMatch * 10, 25);

  // Experience level match
  const expMap: Record<string, number[]> = { entry: [0, 2], mid: [2, 5], senior: [5, 10], lead: [7, 15], executive: [10, 30] };
  const expYears = parseInt(candidate.experience ?? "0") || 0;
  const expRange = expMap[job.experienceLevel ?? "mid"] ?? [0, 30];
  const expScore = expYears >= expRange[0] && expYears <= expRange[1] ? 15 : 5;

  return Math.min(Math.round(skillScore + roleScore + expScore), 100);
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  // Fetch job
  const [job] = await db.select().from(jobs).where(and(eq(jobs.id, id), eq(jobs.recruiterId, userId)));
  if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });

  // Fetch all recruiter candidates
  const allCandidates = await db.select().from(candidates).where(eq(candidates.recruiterId, userId));
  if (allCandidates.length === 0) return NextResponse.json({ matches: [] });

  // Try Gemini for AI scoring
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const candidateSummaries = allCandidates.map((c) => ({
      id: c.id,
      name: c.name,
      currentRole: c.currentRole,
      experience: c.experience,
      skills: parseSkills(c.skills),
      notes: c.notes,
    }));

    const result = await model.generateContent(`
You are a technical recruiter AI. Score each candidate for the following job and return a ranked JSON array.

JOB:
Title: ${job.title}
Experience Level: ${job.experienceLevel ?? "not specified"}
Required Skills: ${parseSkills(job.skills).join(", ")}
Description: ${(job.description ?? "").slice(0, 500)}
Requirements: ${(job.requirements ?? "").slice(0, 500)}

CANDIDATES:
${JSON.stringify(candidateSummaries, null, 2)}

Return ONLY a JSON array, sorted by matchScore descending:
[{ "id": "uuid", "matchScore": 85, "matchedSkills": ["Skill1", "Skill2"], "reason": "One sentence why they match" }]
No markdown, no code fences.`);

    const text = result.response.text();
    const match = text.match(/\[[\s\S]*\]/);
    if (!match) throw new Error("No JSON array");

    const scores: { id: string; matchScore: number; matchedSkills: string[]; reason: string }[] = JSON.parse(match[0]);

    const matches = scores.map((score) => {
      const candidate = allCandidates.find((c) => c.id === score.id);
      if (!candidate) return null;
      return { ...candidate, matchScore: score.matchScore, matchedSkills: score.matchedSkills, reason: score.reason };
    }).filter(Boolean);

    return NextResponse.json({ matches, aiPowered: true });
  } catch {
    // Fallback: keyword scoring
    const matches = allCandidates
      .map((c) => ({
        ...c,
        matchScore: scoreCandidate(c, job),
        matchedSkills: parseSkills(c.skills).filter((s) =>
          parseSkills(job.skills).map((j) => j.toLowerCase()).includes(s.toLowerCase())
        ),
        reason: null,
      }))
      .sort((a, b) => b.matchScore - a.matchScore);

    return NextResponse.json({ matches, aiPowered: false });
  }
}
