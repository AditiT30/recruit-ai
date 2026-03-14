import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { jobs, recruiterSettings } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

// Public endpoint — no auth needed (called from candidate-facing interview pages)
export async function GET(req: NextRequest) {
  const jobId = req.nextUrl.searchParams.get("jobId");
  if (!jobId) return NextResponse.json({ error: "jobId required" }, { status: 400 });

  const jobRows = await db.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
  if (jobRows.length === 0) return NextResponse.json({ error: "Job not found" }, { status: 404 });

  const job = jobRows[0];

  const settingsRows = await db
    .select()
    .from(recruiterSettings)
    .where(eq(recruiterSettings.recruiterId, job.recruiterId))
    .limit(1);

  // Defaults if recruiter hasn't saved settings yet
  const settings = settingsRows[0] ?? {
    companyName: "",
    aiAgentName: "Alex",
    aiTone: "professional",
    screeningQuestionCount: 5,
    techQuestionCount: 7,
    hrQuestionCount: 6,
    screeningPrompt: "",
    techPrompt: "",
    hrPrompt: "",
    interviewLinkExpiryHours: 72,
    allowRetake: "no",
    notifyOnCompletion: "yes",
    notifyOnNewCandidate: "no",
    recruiterId: job.recruiterId,
  };

  // Parse job skills as interview topics
  let topics: string[] = [];
  try {
    topics = job.skills ? JSON.parse(job.skills) : [];
  } catch {
    topics = job.skills?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
  }
  if (topics.length === 0) topics = ["Problem Solving", "Communication", "Role Fit", "Culture Fit"];

  return NextResponse.json({
    job: {
      id: job.id,
      title: job.title,
      department: job.department,
      location: job.location,
      jobType: job.jobType,
      experienceLevel: job.experienceLevel,
      recruiterId: job.recruiterId,
    },
    settings: {
      companyName: settings.companyName || "the company",
      aiAgentName: settings.aiAgentName,
      aiTone: settings.aiTone,
      screeningQuestionCount: settings.screeningQuestionCount,
      techQuestionCount: settings.techQuestionCount,
      hrQuestionCount: settings.hrQuestionCount,
      screeningPrompt: settings.screeningPrompt,
      techPrompt: settings.techPrompt,
      hrPrompt: settings.hrPrompt,
      interviewLinkExpiryHours: settings.interviewLinkExpiryHours,
      allowRetake: settings.allowRetake,
      notifyOnCompletion: settings.notifyOnCompletion,
    },
    topics,
  });
}
