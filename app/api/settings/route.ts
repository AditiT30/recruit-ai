import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { recruiterSettings } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

const DEFAULTS = {
  companyName: "",
  aiAgentName: "Alex",
  aiTone: "professional" as const,
  screeningQuestionCount: 5,
  techQuestionCount: 7,
  hrQuestionCount: 6,
  screeningPrompt: "",
  techPrompt: "",
  hrPrompt: "",
  interviewLinkExpiryHours: 72,
  allowRetake: "no" as const,
  notifyOnCompletion: "yes" as const,
  notifyOnNewCandidate: "no" as const,
};

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await db
    .select()
    .from(recruiterSettings)
    .where(eq(recruiterSettings.recruiterId, userId))
    .limit(1);

  if (rows.length > 0) {
    return NextResponse.json({ settings: rows[0] });
  }

  // First time — insert defaults and return
  const [created] = await db
    .insert(recruiterSettings)
    .values({ recruiterId: userId, ...DEFAULTS })
    .returning();

  return NextResponse.json({ settings: created });
}

export async function PATCH(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  // Whitelist allowed fields
  const allowed = [
    "companyName", "aiAgentName", "aiTone",
    "screeningQuestionCount", "techQuestionCount", "hrQuestionCount",
    "screeningPrompt", "techPrompt", "hrPrompt",
    "interviewLinkExpiryHours", "allowRetake",
    "notifyOnCompletion", "notifyOnNewCandidate",
  ];
  const patch: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in body) patch[key] = body[key];
  }
  patch.updatedAt = new Date();

  // Upsert
  const existing = await db
    .select({ id: recruiterSettings.id })
    .from(recruiterSettings)
    .where(eq(recruiterSettings.recruiterId, userId))
    .limit(1);

  if (existing.length === 0) {
    const [created] = await db
      .insert(recruiterSettings)
      .values({ recruiterId: userId, ...DEFAULTS, ...patch })
      .returning();
    return NextResponse.json({ settings: created });
  }

  const [updated] = await db
    .update(recruiterSettings)
    .set(patch)
    .where(eq(recruiterSettings.recruiterId, userId))
    .returning();

  return NextResponse.json({ settings: updated });
}
