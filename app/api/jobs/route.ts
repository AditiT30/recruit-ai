import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { jobs } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await db
    .select()
    .from(jobs)
    .where(eq(jobs.recruiterId, userId))
    .orderBy(desc(jobs.createdAt));

  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { title, department, location, jobType, experienceLevel, salaryMin, salaryMax, description, requirements, skills } = body;

  if (!title?.trim()) return NextResponse.json({ error: "Title is required" }, { status: 400 });

  const [job] = await db.insert(jobs).values({
    recruiterId: userId,
    title: title.trim(),
    department: department?.trim() || null,
    location: location?.trim() || null,
    jobType: jobType || null,
    experienceLevel: experienceLevel || null,
    salaryMin: salaryMin?.trim() || null,
    salaryMax: salaryMax?.trim() || null,
    description: description?.trim() || null,
    requirements: requirements?.trim() || null,
    skills: skills?.length ? JSON.stringify(skills) : null,
    status: "draft",
  }).returning();

  return NextResponse.json(job, { status: 201 });
}
