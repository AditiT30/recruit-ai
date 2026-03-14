import { db } from "@/lib/db";
import { jobs, recruiterSettings } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import InterviewLanding from "@/components/interview/InterviewLanding";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ type?: string; created?: string }>;
};

export default async function InterviewPage({ params, searchParams }: Props) {
  const { id: jobId } = await params;
  const { type: interviewType = "screening", created } = await searchParams;

  // Fetch job
  const jobRows = await db.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
  if (jobRows.length === 0) notFound();
  const job = jobRows[0];

  // Fetch recruiter settings
  const settingsRows = await db
    .select()
    .from(recruiterSettings)
    .where(eq(recruiterSettings.recruiterId, job.recruiterId))
    .limit(1);

  const settings = settingsRows[0];

  const companyName = settings?.companyName || "the company";

  // Question count based on interview type
  const questionCountMap: Record<string, number> = {
    screening: settings?.screeningQuestionCount ?? 5,
    tech: settings?.techQuestionCount ?? 7,
    hr_final: settings?.hrQuestionCount ?? 6,
  };
  const questionCount = questionCountMap[interviewType] ?? 5;

  // Parse topics from job skills
  let topics: string[] = [];
  try {
    topics = job.skills ? JSON.parse(job.skills) : [];
  } catch {
    topics = job.skills?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
  }
  if (topics.length === 0) topics = ["Problem Solving", "Communication", "Role Fit", "Culture Fit"];

  // Check link expiry
  const expiryHours = settings?.interviewLinkExpiryHours ?? 72;
  let isExpired = false;
  if (expiryHours > 0 && created) {
    const createdMs = parseInt(created, 10);
    const ageMs = Date.now() - createdMs;
    isExpired = ageMs > expiryHours * 60 * 60 * 1000;
  }

  return (
    <InterviewLanding
      jobId={jobId}
      jobTitle={job.title}
      company={companyName}
      interviewType={interviewType}
      topics={topics}
      questionCount={questionCount}
      isExpired={isExpired}
    />
  );
}
