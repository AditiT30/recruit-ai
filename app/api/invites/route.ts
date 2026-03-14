import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { candidates as candidatesTable } from "@/lib/db/schema";
import { inArray } from "drizzle-orm";

const INTERVIEW_TYPE_LABELS: Record<string, string> = {
  screening: "Screening Interview",
  tech: "Technical Interview",
  hr_final: "HR Final Interview",
};

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { candidates, jobTitle, interviewType, interviewLink } = body as {
    candidates: { id: string; name: string; email: string }[];
    jobTitle: string;
    interviewType: string;
    interviewLink: string;
  };

  if (!candidates?.length || !jobTitle || !interviewType || !interviewLink) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const secretKey = process.env.PLUNK_SECRET_API_KEY;
  if (!secretKey) {
    return NextResponse.json({ error: "Plunk API key not configured" }, { status: 500 });
  }

  const typeLabel = INTERVIEW_TYPE_LABELS[interviewType] ?? interviewType;

  const results = await Promise.allSettled(
    candidates.map((candidate) =>
      fetch("https://api.useplunk.com/v1/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${secretKey}`,
        },
        body: JSON.stringify({
          to: candidate.email,
          subject: `You're invited: ${typeLabel} for ${jobTitle}`,
          body: buildEmailHtml({ candidateName: candidate.name, jobTitle, typeLabel, interviewLink }),
          type: "html",
          subscribed: true,
        }),
      }).then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data?.message ?? `HTTP ${res.status}`);
        return data;
      })
    )
  );

  const failed: { email: string; reason: string }[] = [];
  results.forEach((r, i) => {
    if (r.status === "rejected") {
      console.error(`[invites] failed for ${candidates[i].email}:`, r.reason);
      failed.push({ email: candidates[i].email, reason: r.reason?.message ?? String(r.reason) });
    }
  });

  if (failed.length === candidates.length) {
    return NextResponse.json(
      { error: "All emails failed to send", details: failed[0]?.reason, failed },
      { status: 500 }
    );
  }

  // Track which candidates were successfully invited
  const failedEmails = new Set(failed.map((f) => f.email));
  const succeededIds = candidates
    .filter((c) => !failedEmails.has(c.email))
    .map((c) => c.id);

  if (succeededIds.length > 0) {
    await db
      .update(candidatesTable)
      .set({ invitedAt: new Date() })
      .where(inArray(candidatesTable.id, succeededIds));
  }

  return NextResponse.json({
    sent: candidates.length - failed.length,
    failed,
  });
}

function buildEmailHtml({
  candidateName,
  jobTitle,
  typeLabel,
  interviewLink,
}: {
  candidateName: string;
  jobTitle: string;
  typeLabel: string;
  interviewLink: string;
}) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Interview Invitation</title>
</head>
<body style="margin:0;padding:0;background:#080910;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#080910;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:#0d1117;border:1px solid #1e293b;border-radius:16px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#7c3aed,#4f46e5);padding:32px 36px;">
              <p style="margin:0;font-size:13px;font-weight:600;color:#c4b5fd;letter-spacing:0.08em;text-transform:uppercase;">RecruitAI</p>
              <h1 style="margin:8px 0 0;font-size:22px;font-weight:700;color:#ffffff;line-height:1.3;">
                You're invited to a<br/>${typeLabel}
              </h1>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:32px 36px;">
              <p style="margin:0 0 16px;font-size:15px;color:#cbd5e1;line-height:1.6;">
                Hi <strong style="color:#fff;">${candidateName}</strong>,
              </p>
              <p style="margin:0 0 24px;font-size:14px;color:#94a3b8;line-height:1.7;">
                We're excited to move you forward in the hiring process for
                <strong style="color:#e2e8f0;">${jobTitle}</strong>.
                Please click the button below to join your interview session.
              </p>

              <!-- Interview type badge -->
              <table cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
                <tr>
                  <td style="background:#1e1b4b;border:1px solid #4f46e5;border-radius:8px;padding:10px 16px;">
                    <p style="margin:0;font-size:12px;font-weight:600;color:#a5b4fc;letter-spacing:0.05em;text-transform:uppercase;">${typeLabel}</p>
                  </td>
                </tr>
              </table>

              <!-- CTA button -->
              <table cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
                <tr>
                  <td style="background:linear-gradient(135deg,#7c3aed,#4f46e5);border-radius:10px;">
                    <a href="${interviewLink}" target="_blank"
                       style="display:inline-block;padding:14px 28px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;letter-spacing:0.02em;">
                      Join Interview &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Link fallback -->
              <p style="margin:0 0 6px;font-size:12px;color:#475569;">Or copy this link into your browser:</p>
              <p style="margin:0;font-size:11px;color:#6366f1;word-break:break-all;">${interviewLink}</p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background:#0a0d14;border-top:1px solid #1e293b;padding:20px 36px;">
              <p style="margin:0;font-size:11px;color:#334155;text-align:center;">
                Sent by RecruitAI &mdash; If you believe you received this in error, please disregard.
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
