import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { jobs, candidates, screeningCalls } from "@/lib/db/schema";
import { eq, and, isNotNull, desc, count, avg } from "drizzle-orm";
import DashboardHome from "@/components/dashboard/DashboardHome";

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  const userId = user.id;

  // ── Parallel data fetches ──────────────────────────────────────────────────

  const [
    allJobs,
    allCandidates,
    invitedCount,
    screeningStats,
    recentInterviews,
    recentCandidates,
  ] = await Promise.all([
    // All jobs for this recruiter
    db.select().from(jobs).where(eq(jobs.recruiterId, userId)).orderBy(desc(jobs.createdAt)),

    // All candidates with their status
    db.select({
      id: candidates.id,
      name: candidates.name,
      currentRole: candidates.currentRole,
      status: candidates.status,
      jobId: candidates.jobId,
      invitedAt: candidates.invitedAt,
      createdAt: candidates.createdAt,
    })
      .from(candidates)
      .where(eq(candidates.recruiterId, userId))
      .orderBy(desc(candidates.createdAt)),

    // Count of invited candidates
    db.select({ value: count() })
      .from(candidates)
      .where(and(eq(candidates.recruiterId, userId), isNotNull(candidates.invitedAt))),

    // Screening call stats: count completed + avg score
    db.select({
      completedCount: count(screeningCalls.id),
      avgScore: avg(screeningCalls.overallScore),
    })
      .from(screeningCalls)
      .innerJoin(candidates, eq(screeningCalls.candidateId, candidates.id))
      .where(
        and(
          eq(candidates.recruiterId, userId),
          eq(screeningCalls.status, "completed")
        )
      ),

    // 5 most recent completed interviews with candidate info
    db.select({
      callId: screeningCalls.id,
      candidateName: candidates.name,
      candidateRole: candidates.currentRole,
      jobId: candidates.jobId,
      overallScore: screeningCalls.overallScore,
      communicationScore: screeningCalls.communicationScore,
      technicalScore: screeningCalls.technicalScore,
      cultureFitScore: screeningCalls.cultureFitScore,
      durationSeconds: screeningCalls.durationSeconds,
      completedAt: screeningCalls.createdAt,
    })
      .from(screeningCalls)
      .innerJoin(candidates, eq(screeningCalls.candidateId, candidates.id))
      .where(
        and(
          eq(candidates.recruiterId, userId),
          eq(screeningCalls.status, "completed")
        )
      )
      .orderBy(desc(screeningCalls.createdAt))
      .limit(5),

    // 6 most recently added candidates
    db.select({
      id: candidates.id,
      name: candidates.name,
      currentRole: candidates.currentRole,
      status: candidates.status,
      jobId: candidates.jobId,
      createdAt: candidates.createdAt,
    })
      .from(candidates)
      .where(eq(candidates.recruiterId, userId))
      .orderBy(desc(candidates.createdAt))
      .limit(6),
  ]);

  // ── Derived stats ──────────────────────────────────────────────────────────

  const jobsByStatus = {
    active: allJobs.filter((j) => j.status === "active").length,
    draft: allJobs.filter((j) => j.status === "draft").length,
    closed: allJobs.filter((j) => j.status === "closed").length,
    expired: allJobs.filter((j) => j.status === "expired").length,
    total: allJobs.length,
  };

  const candidatesByStatus = {
    queued: allCandidates.filter((c) => c.status === "queued").length,
    screened: allCandidates.filter((c) => c.status === "screened").length,
    scheduled: allCandidates.filter((c) => c.status === "scheduled").length,
    rejected: allCandidates.filter((c) => c.status === "rejected").length,
    total: allCandidates.length,
  };

  // Build a job lookup map for labels
  const jobMap: Record<string, string> = {};
  for (const j of allJobs) jobMap[j.id] = j.title;

  // Serialize for client
  const stats = {
    activeJobs: jobsByStatus.active,
    totalJobs: jobsByStatus.total,
    totalCandidates: candidatesByStatus.total,
    invitesSent: invitedCount[0]?.value ?? 0,
    interviewsCompleted: screeningStats[0]?.completedCount ?? 0,
    avgScore: screeningStats[0]?.avgScore
      ? Math.round(Number(screeningStats[0].avgScore))
      : null,
    candidatesByStatus,
    jobsByStatus,
  };

  const serializedInterviews = recentInterviews.map((r) => ({
    ...r,
    jobTitle: r.jobId ? (jobMap[r.jobId] ?? null) : null,
    completedAt: r.completedAt.toISOString(),
  }));

  const serializedCandidates = recentCandidates.map((c) => ({
    ...c,
    jobTitle: c.jobId ? (jobMap[c.jobId] ?? null) : null,
    createdAt: c.createdAt.toISOString(),
    invitedAt: null, // not needed here
  }));

  const serializedJobs = allJobs.slice(0, 4).map((j) => ({
    id: j.id,
    title: j.title,
    department: j.department,
    location: j.location,
    status: j.status,
    candidateCount: allCandidates.filter((c) => c.jobId === j.id).length,
    createdAt: j.createdAt.toISOString(),
  }));

  // ── Build activity feed from already-fetched data ─────────────────────────
  type ActivityItem = {
    id: string;
    type: "job_created" | "candidate_added" | "invite_sent" | "interview_completed";
    label: string;
    sublabel: string | null;
    timestamp: string;
    score: number | null;
  };

  const activityItems: ActivityItem[] = [];

  // Jobs created
  for (const j of allJobs) {
    activityItems.push({
      id: `job-${j.id}`,
      type: "job_created",
      label: j.title,
      sublabel: j.department ?? null,
      timestamp: j.createdAt.toISOString(),
      score: null,
    });
  }

  // Candidates added
  for (const c of allCandidates) {
    activityItems.push({
      id: `cand-${c.id}`,
      type: "candidate_added",
      label: c.name,
      sublabel: c.currentRole ?? (c.jobId ? jobMap[c.jobId] : null) ?? null,
      timestamp: c.createdAt.toISOString(),
      score: null,
    });
    // Invite sent (separate event)
    if (c.invitedAt) {
      activityItems.push({
        id: `invite-${c.id}`,
        type: "invite_sent",
        label: c.name,
        sublabel: c.jobId ? (jobMap[c.jobId] ?? null) : null,
        timestamp: c.invitedAt.toISOString(),
        score: null,
      });
    }
  }

  // Interviews completed
  for (const r of recentInterviews) {
    activityItems.push({
      id: `call-${r.callId}`,
      type: "interview_completed",
      label: r.candidateName,
      sublabel: r.jobId ? (jobMap[r.jobId] ?? null) : null,
      timestamp: r.completedAt.toISOString(),
      score: r.overallScore,
    });
  }

  // Sort newest first, take top 12
  activityItems.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  const recentActivity = activityItems.slice(0, 12);

  return (
    <DashboardHome
      user={{
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.emailAddresses[0]?.emailAddress ?? "",
        imageUrl: user.imageUrl,
      }}
      stats={stats}
      recentInterviews={serializedInterviews}
      recentCandidates={serializedCandidates}
      recentJobs={serializedJobs}
      recentActivity={recentActivity}
    />
  );
}
