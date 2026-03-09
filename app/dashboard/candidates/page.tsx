import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { candidates } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import CandidatesClient from "@/components/dashboard/candidates/CandidatesClient";

export default async function CandidatesPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const rows = await db
    .select()
    .from(candidates)
    .where(eq(candidates.recruiterId, userId))
    .orderBy(desc(candidates.createdAt));

  // Serialize dates to strings for client component
  const serialized = rows.map((c) => ({
    ...c,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  }));

  return <CandidatesClient initialCandidates={serialized} />;
}
