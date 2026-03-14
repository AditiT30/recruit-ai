"use client";

import Link from "next/link";
import {
  Briefcase, Users, Mail, BarChart3, TrendingUp,
  ChevronRight, Mic, Clock, CheckCircle2, Circle,
  ArrowUpRight, CalendarCheck2, Bot, Plus,
  UserPlus, Zap, Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow, format } from "date-fns";

// ── Types ─────────────────────────────────────────────────────────────────────

type Stats = {
  activeJobs: number;
  totalJobs: number;
  totalCandidates: number;
  invitesSent: number;
  interviewsCompleted: number;
  avgScore: number | null;
  candidatesByStatus: { queued: number; screened: number; scheduled: number; rejected: number; total: number };
  jobsByStatus: { active: number; draft: number; closed: number; expired: number; total: number };
};

type RecentInterview = {
  callId: string;
  candidateName: string;
  candidateRole: string | null;
  jobTitle: string | null;
  overallScore: number | null;
  communicationScore: number | null;
  technicalScore: number | null;
  cultureFitScore: number | null;
  durationSeconds: number | null;
  completedAt: string;
};

type RecentCandidate = {
  id: string;
  name: string;
  currentRole: string | null;
  status: string;
  jobTitle: string | null;
  createdAt: string;
};

type RecentJob = {
  id: string;
  title: string;
  department: string | null;
  location: string | null;
  status: string;
  candidateCount: number;
  createdAt: string;
};

type ActivityItem = {
  id: string;
  type: "job_created" | "candidate_added" | "invite_sent" | "interview_completed";
  label: string;
  sublabel: string | null;
  timestamp: string;
  score: number | null;
};

type User = {
  firstName: string | null;
  lastName: string | null;
  email: string;
  imageUrl: string;
};

type Props = {
  user: User;
  stats: Stats;
  recentInterviews: RecentInterview[];
  recentCandidates: RecentCandidate[];
  recentJobs: RecentJob[];
  recentActivity: ActivityItem[];
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

function getAvatarColor(name: string) {
  const colors = [
    "from-teal-500/30 to-cyan-600/30 border-teal-600/30 text-teal-300",
    "from-violet-500/30 to-purple-600/30 border-violet-600/30 text-violet-300",
    "from-blue-500/30 to-indigo-600/30 border-blue-600/30 text-blue-300",
    "from-rose-500/30 to-pink-600/30 border-rose-600/30 text-rose-300",
    "from-amber-500/30 to-orange-600/30 border-amber-600/30 text-amber-300",
  ];
  return colors[name.charCodeAt(0) % colors.length];
}

function scoreCls(score: number) {
  if (score >= 75) return "text-teal-400";
  if (score >= 50) return "text-amber-400";
  return "text-rose-400";
}

function scoreBarCls(score: number) {
  if (score >= 75) return "bg-teal-500";
  if (score >= 50) return "bg-amber-500";
  return "bg-rose-500";
}

function formatDuration(s: number | null) {
  if (!s) return null;
  const m = Math.floor(s / 60);
  return m > 0 ? `${m}m` : `${s}s`;
}

const CANDIDATE_STATUS_CLS: Record<string, string> = {
  queued:    "border-slate-700 bg-slate-800/60 text-slate-400",
  calling:   "border-blue-600/40 bg-blue-600/10 text-blue-400",
  screened:  "border-teal-600/40 bg-teal-600/10 text-teal-400",
  scheduled: "border-violet-600/40 bg-violet-600/10 text-violet-400",
  rejected:  "border-rose-600/40 bg-rose-600/10 text-rose-400",
};

const JOB_STATUS_CLS: Record<string, string> = {
  active:  "border-teal-600/40 bg-teal-600/10 text-teal-400",
  draft:   "border-slate-700 bg-slate-800/60 text-slate-400",
  expired: "border-amber-600/40 bg-amber-600/10 text-amber-400",
  closed:  "border-rose-600/40 bg-rose-600/10 text-rose-400",
};

const ACTIVITY_META: Record<
  ActivityItem["type"],
  { icon: React.ElementType; color: string; verb: string }
> = {
  job_created:           { icon: Briefcase,  color: "text-teal-400 bg-teal-600/10 border-teal-600/25",   verb: "Job posted" },
  candidate_added:       { icon: UserPlus,   color: "text-violet-400 bg-violet-600/10 border-violet-600/25", verb: "Candidate added" },
  invite_sent:           { icon: Mail,       color: "text-blue-400 bg-blue-600/10 border-blue-600/25",    verb: "Invite sent" },
  interview_completed:   { icon: Mic,        color: "text-cyan-400 bg-cyan-600/10 border-cyan-600/25",    verb: "Interview completed" },
};

// ── Sub-components ────────────────────────────────────────────────────────────

function StatCard({
  icon: Icon, label, value, sub, accent, href,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  accent: string;
  href?: string;
}) {
  const inner = (
    <div className={cn(
      "rounded-xl border border-slate-800 bg-slate-900/60 p-5 flex flex-col gap-3 transition-colors",
      href && "hover:border-slate-700",
    )}>
      <div className="flex items-center justify-between">
        <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg border", accent)}>
          <Icon className="h-4 w-4" />
        </div>
        {href && <ArrowUpRight className="h-3.5 w-3.5 text-slate-600" />}
      </div>
      <div>
        <p className="text-2xl font-bold text-white tabular-nums">{value}</p>
        <p className="text-sm text-slate-500 mt-0.5">{label}</p>
        {sub && <p className="text-xs text-slate-600 mt-1">{sub}</p>}
      </div>
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

function SectionHeader({ title, href, count, icon: Icon }: {
  title: string; href?: string; count?: number; icon?: React.ElementType;
}) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="h-4 w-4 text-slate-400" />}
        <h2 className="text-sm font-semibold text-white">{title}</h2>
        {count !== undefined && (
          <Badge variant="outline" className="border-slate-700 text-slate-500 text-xs">{count}</Badge>
        )}
      </div>
      {href && (
        <Link href={href} className="flex items-center gap-1 text-xs text-slate-500 hover:text-teal-400 transition-colors">
          View all <ChevronRight className="h-3 w-3" />
        </Link>
      )}
    </div>
  );
}

function EmptyState({ icon: Icon, message, sub, action }: {
  icon: React.ElementType;
  message: string;
  sub?: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="flex flex-col items-center justify-center py-10 gap-3 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-800 bg-slate-900">
        <Icon className="h-4 w-4 text-slate-600" />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{message}</p>
        {sub && <p className="text-xs text-slate-600 mt-0.5">{sub}</p>}
      </div>
      {action && (
        <Link href={action.href} className="text-xs text-teal-400 hover:text-teal-300 transition-colors flex items-center gap-1">
          {action.label} <ChevronRight className="h-3 w-3" />
        </Link>
      )}
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function DashboardHome({
  user, stats, recentInterviews, recentCandidates, recentJobs, recentActivity,
}: Props) {
  const displayName = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const pipeline = [
    { label: "Added",     value: stats.candidatesByStatus.total,     barCls: "bg-slate-500" },
    { label: "Invited",   value: stats.invitesSent,                  barCls: "bg-violet-500" },
    { label: "Screened",  value: stats.interviewsCompleted,          barCls: "bg-teal-500" },
    { label: "Scheduled", value: stats.candidatesByStatus.scheduled, barCls: "bg-blue-500" },
  ];

  // ── Quick actions config ──
  const QUICK_ACTIONS = [
    {
      icon: Plus,
      label: "Post a Job",
      description: "Create a new job posting and define role requirements",
      href: "/dashboard/jobs",
      accent: "bg-teal-600/10 border-teal-600/20 text-teal-400",
      glow: "hover:border-teal-600/40 hover:bg-teal-600/5",
    },
    {
      icon: UserPlus,
      label: "Add a Candidate",
      description: "Import or manually add candidates to your pipeline",
      href: "/dashboard/candidates",
      accent: "bg-violet-600/10 border-violet-600/20 text-violet-400",
      glow: "hover:border-violet-600/40 hover:bg-violet-600/5",
    },
    {
      icon: CalendarCheck2,
      label: "View Interviews",
      description: "Track invite status and see completed interview results",
      href: "/dashboard/interviews",
      accent: "bg-blue-600/10 border-blue-600/20 text-blue-400",
      glow: "hover:border-blue-600/40 hover:bg-blue-600/5",
    },
    {
      icon: Bot,
      label: "Configure AI Agent",
      description: "Set tone, question counts, prompts and notifications",
      href: "/dashboard/settings",
      accent: "bg-cyan-600/10 border-cyan-600/20 text-cyan-400",
      glow: "hover:border-cyan-600/40 hover:bg-cyan-600/5",
    },
  ];

  return (
    <div className="flex flex-col gap-6 p-6 max-w-screen-xl mx-auto">

      {/* ── Welcome header ── */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 px-6 py-5">
        <div className="flex items-center gap-4">
          {user.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.imageUrl} alt={displayName}
              className="h-11 w-11 rounded-full border-2 border-teal-600/40 shrink-0" />
          ) : (
            <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-full border bg-gradient-to-br text-sm font-bold", getAvatarColor(displayName))}>
              {getInitials(displayName)}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-white">{greeting}, {user.firstName ?? displayName}!</h1>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
          {stats.avgScore !== null && (
            <div className="hidden sm:flex flex-col items-end gap-0.5">
              <span className="text-xs text-slate-500">Avg interview score</span>
              <span className={cn("text-xl font-bold tabular-nums", scoreCls(stats.avgScore))}>{stats.avgScore}%</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Briefcase} label="Active Jobs" value={stats.activeJobs}
          sub={stats.totalJobs > 0 ? `${stats.totalJobs} total` : undefined}
          accent="bg-teal-600/15 border-teal-600/30 text-teal-400" href="/dashboard/jobs" />
        <StatCard icon={Users} label="Candidates" value={stats.totalCandidates}
          sub={stats.candidatesByStatus.screened > 0 ? `${stats.candidatesByStatus.screened} screened` : undefined}
          accent="bg-cyan-600/15 border-cyan-600/30 text-cyan-400" href="/dashboard/candidates" />
        <StatCard icon={Mail} label="Invites Sent" value={stats.invitesSent}
          sub={stats.totalCandidates > 0 ? `${Math.round((stats.invitesSent / stats.totalCandidates) * 100)}% of candidates` : undefined}
          accent="bg-violet-600/15 border-violet-600/30 text-violet-400" href="/dashboard/interviews" />
        <StatCard icon={BarChart3} label="Interviews Done" value={stats.interviewsCompleted}
          sub={stats.avgScore !== null ? `Avg score ${stats.avgScore}%` : undefined}
          accent="bg-blue-600/15 border-blue-600/30 text-blue-400" href="/dashboard/interviews" />
      </div>

      {/* ── Quick Actions ── */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
        <SectionHeader title="Quick Actions" icon={Zap} />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {QUICK_ACTIONS.map(({ icon: Icon, label, description, href, accent, glow }) => (
            <Link key={label} href={href}>
              <div className={cn(
                "rounded-xl border border-slate-800 bg-slate-950/40 p-4 flex flex-col gap-3 transition-all group h-full",
                glow,
              )}>
                <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg border", accent)}>
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white group-hover:text-white">{label}</p>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{description}</p>
                </div>
                <div className="mt-auto flex items-center gap-1 text-xs text-slate-600 group-hover:text-teal-400 transition-colors">
                  Go <ChevronRight className="h-3 w-3" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Middle: Pipeline + Recent candidates | Recent interviews ── */}
      <div className="grid gap-4 lg:grid-cols-2">

        {/* Left */}
        <div className="flex flex-col gap-4">

          {/* Candidate pipeline */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
            <SectionHeader title="Candidate Pipeline" icon={Users} />
            <div className="flex flex-col gap-3">
              {pipeline.map(({ label, value, barCls }) => {
                const pct = stats.candidatesByStatus.total > 0
                  ? Math.round((value / stats.candidatesByStatus.total) * 100)
                  : 0;
                return (
                  <div key={label} className="flex items-center gap-3">
                    <span className="w-20 shrink-0 text-xs text-slate-400">{label}</span>
                    <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className={cn("h-full rounded-full transition-all", barCls)} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="w-16 flex items-center justify-end gap-1.5 shrink-0">
                      <span className="text-sm font-semibold text-white tabular-nums">{value}</span>
                      {stats.candidatesByStatus.total > 0 && (
                        <span className="text-[10px] text-slate-600 tabular-nums">{pct}%</span>
                      )}
                    </div>
                  </div>
                );
              })}
              {stats.totalCandidates === 0 && (
                <p className="text-xs text-slate-600 text-center pt-2">Add candidates to see pipeline data</p>
              )}
            </div>
          </div>

          {/* Recent candidates */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
            <SectionHeader title="Recent Candidates" href="/dashboard/candidates" count={recentCandidates.length} />
            {recentCandidates.length === 0 ? (
              <EmptyState icon={Users} message="No candidates yet"
                action={{ label: "Add candidates", href: "/dashboard/candidates" }} />
            ) : (
              <div className="flex flex-col divide-y divide-slate-800">
                {recentCandidates.map((c) => (
                  <div key={c.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                    <div className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-md border bg-gradient-to-br text-[10px] font-bold", getAvatarColor(c.name))}>
                      {getInitials(c.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{c.name}</p>
                      <p className="text-xs text-slate-500 truncate">{c.currentRole ?? c.jobTitle ?? "—"}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <Badge variant="outline" className={cn("text-[10px] capitalize", CANDIDATE_STATUS_CLS[c.status])}>
                        {c.status}
                      </Badge>
                      <span className="text-[10px] text-slate-600">
                        {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Recent interviews */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <SectionHeader title="Recent Interviews" href="/dashboard/interviews" count={recentInterviews.length} icon={Mic} />
          {recentInterviews.length === 0 ? (
            <EmptyState icon={Mic} message="No completed interviews yet"
              sub="Send invites from Jobs → Find Candidates" />
          ) : (
            <div className="flex flex-col gap-3">
              {recentInterviews.map((r) => (
                <div key={r.callId} className="rounded-xl border border-slate-800 bg-slate-950/40 p-3.5 flex flex-col gap-2.5">
                  <div className="flex items-start gap-2.5">
                    <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-md border bg-gradient-to-br text-[10px] font-bold", getAvatarColor(r.candidateName))}>
                      {getInitials(r.candidateName)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{r.candidateName}</p>
                      <p className="text-xs text-slate-500 truncate">{r.candidateRole ?? r.jobTitle ?? "—"}</p>
                    </div>
                    {r.overallScore !== null && (
                      <span className={cn("text-sm font-bold tabular-nums shrink-0", scoreCls(r.overallScore))}>
                        {r.overallScore}%
                      </span>
                    )}
                  </div>
                  {r.overallScore !== null && (
                    <div className="h-1 rounded-full bg-slate-800 overflow-hidden">
                      <div className={cn("h-full rounded-full", scoreBarCls(r.overallScore))} style={{ width: `${r.overallScore}%` }} />
                    </div>
                  )}
                  {(r.communicationScore !== null || r.technicalScore !== null || r.cultureFitScore !== null) && (
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { label: "Comm", val: r.communicationScore },
                        { label: "Tech", val: r.technicalScore },
                        { label: "Culture", val: r.cultureFitScore },
                      ].map(({ label, val }) => (
                        <div key={label} className="rounded-md bg-slate-900 border border-slate-800 px-2 py-1.5 text-center">
                          <p className="text-[9px] text-slate-600">{label}</p>
                          <p className={cn("text-xs font-semibold tabular-nums", val !== null ? scoreCls(val) : "text-slate-600")}>
                            {val !== null ? `${val}%` : "—"}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-0.5">
                    {r.jobTitle && (
                      <span className="flex items-center gap-1 text-[10px] text-slate-600">
                        <Briefcase className="h-3 w-3" />{r.jobTitle}
                      </span>
                    )}
                    <div className="flex items-center gap-2 ml-auto">
                      {r.durationSeconds && (
                        <span className="flex items-center gap-1 text-[10px] text-slate-600">
                          <Clock className="h-3 w-3" />{formatDuration(r.durationSeconds)}
                        </span>
                      )}
                      <span className="text-[10px] text-slate-600">
                        {format(new Date(r.completedAt), "MMM d")}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Recent Activity + Jobs ── */}
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">

        {/* Recent Activity */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <SectionHeader title="Recent Activity" icon={Activity} />
          {recentActivity.length === 0 ? (
            <EmptyState icon={Activity} message="No activity yet"
              sub="Activity appears as you post jobs and add candidates" />
          ) : (
            <div className="relative flex flex-col">
              {/* Vertical timeline line */}
              <div className="absolute left-[15px] top-2 bottom-2 w-px bg-slate-800" />
              <div className="flex flex-col gap-0">
                {recentActivity.map((item, i) => {
                  const meta = ACTIVITY_META[item.type];
                  const Icon = meta.icon;
                  return (
                    <div key={item.id} className={cn("flex gap-3 pb-4", i === recentActivity.length - 1 && "pb-0")}>
                      {/* Icon dot on timeline */}
                      <div className={cn(
                        "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border",
                        meta.color,
                      )}>
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      {/* Content */}
                      <div className="flex-1 min-w-0 pt-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-400 leading-none">{meta.verb}</p>
                            <p className="text-sm font-semibold text-white truncate mt-0.5">{item.label}</p>
                            {item.sublabel && (
                              <p className="text-xs text-slate-500 truncate">{item.sublabel}</p>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <span className="text-[10px] text-slate-600 whitespace-nowrap">
                              {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                            </span>
                            {item.type === "interview_completed" && item.score !== null && (
                              <span className={cn("text-xs font-bold tabular-nums", scoreCls(item.score))}>
                                {item.score}%
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Jobs grid */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <SectionHeader title="Jobs" href="/dashboard/jobs" count={recentJobs.length} icon={Briefcase} />
          {recentJobs.length === 0 ? (
            <EmptyState icon={Briefcase} message="No jobs yet"
              action={{ label: "Create your first job", href: "/dashboard/jobs" }} />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {recentJobs.map((j) => (
                <Link key={j.id} href="/dashboard/jobs">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 flex flex-col gap-3 hover:border-slate-700 transition-colors h-full">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-white leading-snug line-clamp-2">{j.title}</p>
                      <Badge variant="outline" className={cn("text-[10px] capitalize shrink-0", JOB_STATUS_CLS[j.status])}>
                        {j.status}
                      </Badge>
                    </div>
                    {j.department && <p className="text-xs text-slate-500 truncate">{j.department}</p>}
                    <div className="mt-auto flex items-center justify-between pt-2 border-t border-slate-800">
                      <span className="flex items-center gap-1 text-xs text-slate-500">
                        <Users className="h-3 w-3" />
                        {j.candidateCount} candidate{j.candidateCount !== 1 ? "s" : ""}
                      </span>
                      {j.status === "active" && <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom stats row ── */}
      {(stats.totalJobs > 0 || stats.totalCandidates > 0) && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Active jobs",          value: stats.jobsByStatus.active,          color: "text-teal-400",   dot: "bg-teal-500" },
            { label: "Draft jobs",           value: stats.jobsByStatus.draft,           color: "text-slate-400",  dot: "bg-slate-500" },
            { label: "Screened & scheduled", value: stats.candidatesByStatus.screened + stats.candidatesByStatus.scheduled, color: "text-cyan-400", dot: "bg-cyan-500" },
            { label: "Awaiting screening",   value: stats.candidatesByStatus.queued,    color: "text-slate-400",  dot: "bg-slate-600" },
          ].map(({ label, value, color, dot }) => (
            <div key={label} className="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 flex items-center gap-3">
              <span className={cn("h-2 w-2 rounded-full shrink-0", dot)} />
              <div className="min-w-0">
                <p className="text-xs text-slate-500 truncate">{label}</p>
                <p className={cn("text-xl font-bold tabular-nums", color)}>{value}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Avg score banner (shown only when interviews exist) ── */}
      {stats.interviewsCompleted > 0 && stats.avgScore !== null && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 px-5 py-4 flex items-center gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600/10 border border-teal-600/20">
            <TrendingUp className="h-5 w-5 text-teal-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white">
              {stats.interviewsCompleted} interview{stats.interviewsCompleted !== 1 ? "s" : ""} completed
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Average score across all completed AI screening sessions</p>
          </div>
          <div className="flex items-baseline gap-1 shrink-0">
            <span className={cn("text-3xl font-bold tabular-nums", scoreCls(stats.avgScore))}>{stats.avgScore}</span>
            <span className="text-sm text-slate-500">%</span>
          </div>
        </div>
      )}

      {/* Passed/rejected summary */}
      {stats.totalCandidates > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-teal-600/20 bg-teal-600/5 px-5 py-4 flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-teal-400 shrink-0" />
            <div>
              <p className="text-xs text-slate-500">Screened / Scheduled</p>
              <p className="text-xl font-bold text-teal-400 tabular-nums">
                {stats.candidatesByStatus.screened + stats.candidatesByStatus.scheduled}
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 px-5 py-4 flex items-center gap-3">
            <Circle className="h-5 w-5 text-slate-600 shrink-0" />
            <div>
              <p className="text-xs text-slate-500">Awaiting / Rejected</p>
              <p className="text-xl font-bold text-slate-400 tabular-nums">
                {stats.candidatesByStatus.queued + stats.candidatesByStatus.rejected}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
