import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { jobs, users, recruiterSettings } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

// Public endpoint — called from the candidate's browser when they finish the interview
export async function POST(req: NextRequest) {
  const { jobId, candidateName, interviewType } = await req.json();
  if (!jobId || !candidateName) {
    return NextResponse.json({ ok: false, error: "Missing fields" }, { status: 400 });
  }

  const jobRows = await db.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
  if (jobRows.length === 0) return NextResponse.json({ ok: false });

  const job = jobRows[0];

  // Check if recruiter wants this notification
  const settingsRows = await db
    .select()
    .from(recruiterSettings)
    .where(eq(recruiterSettings.recruiterId, job.recruiterId))
    .limit(1);

  const notifyOn = settingsRows[0]?.notifyOnCompletion ?? "yes";
  if (notifyOn !== "yes") return NextResponse.json({ ok: true, skipped: true });

  // Get recruiter's email
  const userRows = await db.select().from(users).where(eq(users.clerkId, job.recruiterId)).limit(1);
  if (userRows.length === 0) return NextResponse.json({ ok: false });

  const recruiterEmail = userRows[0].email;
  const recruiterName = [userRows[0].firstName, userRows[0].lastName].filter(Boolean).join(" ") || "Recruiter";

  const TYPE_LABELS: Record<string, string> = {
    screening: "Screening Interview",
    tech: "Technical Interview",
    hr_final: "HR Final Interview",
  };
  const typeLabel = TYPE_LABELS[interviewType] ?? "Interview";

  const secretKey = process.env.PLUNK_SECRET_API_KEY;
  if (!secretKey) return NextResponse.json({ ok: false, error: "Plunk not configured" });

  try {
    const res = await fetch("https://api.useplunk.com/v1/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${secretKey}`,
      },
      body: JSON.stringify({
        to: recruiterEmail,
        subject: `Interview completed: ${candidateName} — ${job.title}`,
        body: buildNotificationEmail({ recruiterName, candidateName, jobTitle: job.title, typeLabel }),
        type: "html",
        subscribed: true,
      }),
    });

    if (!res.ok) {
      console.error("[notify] Plunk error:", await res.text());
      return NextResponse.json({ ok: false });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[notify]", err);
    return NextResponse.json({ ok: false });
  }
}

function buildNotificationEmail({
  recruiterName,
  candidateName,
  jobTitle,
  typeLabel,
}: {
  recruiterName: string;
  candidateName: string;
  jobTitle: string;
  typeLabel: string;
}) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Interview Completed</title>
</head>
<body style="margin:0;padding:0;background:#080910;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#080910;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:#0d1117;border:1px solid #1e293b;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background:linear-gradient(135deg,#0f766e,#0891b2);padding:32px 36px;">
              <p style="margin:0;font-size:13px;font-weight:600;color:#99f6e4;letter-spacing:0.08em;text-transform:uppercase;">RecruitAI — Interview Alert</p>
              <h1 style="margin:8px 0 0;font-size:22px;font-weight:700;color:#ffffff;line-height:1.3;">
                Interview Completed
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 36px;">
              <p style="margin:0 0 16px;font-size:15px;color:#cbd5e1;line-height:1.6;">
                Hi <strong style="color:#fff;">${recruiterName}</strong>,
              </p>
              <p style="margin:0 0 24px;font-size:14px;color:#94a3b8;line-height:1.7;">
                <strong style="color:#e2e8f0;">${candidateName}</strong> has just completed their
                <strong style="color:#e2e8f0;">${typeLabel}</strong> for the
                <strong style="color:#e2e8f0;">${jobTitle}</strong> position.
              </p>
              <table cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
                <tr>
                  <td style="background:#134e4a;border:1px solid #0f766e;border-radius:8px;padding:10px 16px;">
                    <p style="margin:0;font-size:12px;font-weight:600;color:#5eead4;letter-spacing:0.05em;text-transform:uppercase;">${typeLabel} — Completed</p>
                  </td>
                </tr>
              </table>
              <p style="margin:0;font-size:13px;color:#64748b;">
                Log in to your RecruitAI dashboard to review the interview transcript and AI-generated scores.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background:#0a0d14;border-top:1px solid #1e293b;padding:20px 36px;">
              <p style="margin:0;font-size:11px;color:#334155;text-align:center;">
                Sent by RecruitAI — AI Voice Recruiter
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
