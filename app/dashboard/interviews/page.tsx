import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { jobs, candidates, screeningCalls } from "@/lib/db/schema";
import { eq, desc, isNotNull, and } from "drizzle-orm";
import InterviewsClient from "@/components/dashboard/interviews/InterviewsClient";

export default async function InterviewsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  // Fetch all recruiter's jobs
  const allJobs = await db
    .select()
    .from(jobs)
    .where(eq(jobs.recruiterId, userId))
    .orderBy(desc(jobs.createdAt));

  // Fetch all invited candidates (invitedAt IS NOT NULL), left join screeningCalls
  const invitedRows = await db
    .select({
      id: candidates.id,
      name: candidates.name,
      email: candidates.email,
      phone: candidates.phone,
      currentRole: candidates.currentRole,
      location: candidates.location,
      experience: candidates.experience,
      skills: candidates.skills,
      status: candidates.status,
      jobId: candidates.jobId,
      invitedAt: candidates.invitedAt,
      createdAt: candidates.createdAt,
      // Screening call fields
      callId: screeningCalls.id,
      callStatus: screeningCalls.status,
      overallScore: screeningCalls.overallScore,
      communicationScore: screeningCalls.communicationScore,
      technicalScore: screeningCalls.technicalScore,
      cultureFitScore: screeningCalls.cultureFitScore,
      aiSummary: screeningCalls.aiSummary,
      transcript: screeningCalls.transcript,
      callEndedAt: screeningCalls.callEndedAt,
      durationSeconds: screeningCalls.durationSeconds,
    })
    .from(candidates)
    .leftJoin(screeningCalls, and(
      eq(screeningCalls.candidateId, candidates.id),
      eq(screeningCalls.status, "completed")
    ))
    .where(and(
      eq(candidates.recruiterId, userId),
      isNotNull(candidates.invitedAt)
    ))
    .orderBy(desc(candidates.invitedAt));

  const serializedJobs = allJobs.map((j) => ({
    ...j,
    createdAt: j.createdAt.toISOString(),
    updatedAt: j.updatedAt.toISOString(),
  }));

  const serializedCandidates = invitedRows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    phone: r.phone,
    currentRole: r.currentRole,
    location: r.location,
    experience: r.experience,
    skills: r.skills,
    status: r.status,
    jobId: r.jobId,
    invitedAt: r.invitedAt ? r.invitedAt.toISOString() : null,
    createdAt: r.createdAt.toISOString(),
    // Screening call
    callId: r.callId,
    callStatus: r.callStatus,
    overallScore: r.overallScore,
    communicationScore: r.communicationScore,
    technicalScore: r.technicalScore,
    cultureFitScore: r.cultureFitScore,
    aiSummary: r.aiSummary,
    transcript: r.transcript,
    callEndedAt: r.callEndedAt ? r.callEndedAt.toISOString() : null,
    durationSeconds: r.durationSeconds,
  }));

  return (
    <InterviewsClient
      initialJobs={serializedJobs}
      initialCandidates={serializedCandidates}
    />
  );
}
