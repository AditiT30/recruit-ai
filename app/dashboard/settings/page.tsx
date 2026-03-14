import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { recruiterSettings } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import SettingsClient from "@/components/dashboard/settings/SettingsClient";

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

export default async function SettingsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const rows = await db
    .select()
    .from(recruiterSettings)
    .where(eq(recruiterSettings.recruiterId, userId))
    .limit(1);

  const settings = rows[0]
    ? {
        ...rows[0],
        createdAt: rows[0].createdAt.toISOString(),
        updatedAt: rows[0].updatedAt.toISOString(),
      }
    : null;

  return <SettingsClient initialSettings={settings ?? { ...DEFAULTS, id: "", recruiterId: userId, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }} />;
}
