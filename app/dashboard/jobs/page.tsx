import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { jobs } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import JobsClient from "@/components/dashboard/jobs/JobsClient";

export default async function JobsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const rows = await db
    .select()
    .from(jobs)
    .where(eq(jobs.recruiterId, userId))
    .orderBy(desc(jobs.createdAt));

  const serialized = rows.map((j) => ({
    ...j,
    createdAt: j.createdAt.toISOString(),
    updatedAt: j.updatedAt.toISOString(),
  }));

  return <JobsClient initialJobs={serialized} />;
}
