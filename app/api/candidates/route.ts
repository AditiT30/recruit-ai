import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { candidates } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await db
    .select()
    .from(candidates)
    .where(eq(candidates.recruiterId, userId))
    .orderBy(desc(candidates.createdAt));

  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { name, email, phone, currentRole, location, experience, skills, notes } = body;

  if (!name?.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const [candidate] = await db
    .insert(candidates)
    .values({
      recruiterId: userId,
      name: name.trim(),
      email: email?.trim() || null,
      phone: phone?.trim() || null,
      currentRole: currentRole?.trim() || null,
      location: location?.trim() || null,
      experience: experience?.trim() || null,
      skills: skills ? JSON.stringify(skills) : null,
      notes: notes?.trim() || null,
    })
    .returning();

  return NextResponse.json(candidate, { status: 201 });
}
