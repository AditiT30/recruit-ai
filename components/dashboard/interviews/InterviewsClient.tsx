"use client";

import { useState, useMemo } from "react";
import {
  Search,
  CalendarCheck2,
  Users,
  ChevronDown,
  Mail,
  MapPin,
  Clock,
  MessageSquare,
  ChevronUp,
  Briefcase,
  Mic,
  BarChart3,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format, formatDistanceToNow } from "date-fns";

type Job = {
  id: string;
  title: string;
  department: string | null;
  status: string;
};

type InvitedCandidate = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  currentRole: string | null;
  location: string | null;
  experience: string | null;
  skills: string | null;
  status: string;
  jobId: string | null;
  invitedAt: string | null;
  createdAt: string;
  // Screening call (null if not completed)
  callId: string | null;
  callStatus: string | null;
  overallScore: number | null;
  communicationScore: number | null;
  technicalScore: number | null;
  cultureFitScore: number | null;
  aiSummary: string | null;
  transcript: string | null;
  callEndedAt: string | null;
  durationSeconds: number | null;
};

type Props = {
  initialJobs: Job[];
  initialCandidates: InvitedCandidate[];
};

type ScoreFilter = "all" | "high" | "mid" | "low";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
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

function ScoreBar({ score, className }: { score: number; className?: string }) {
  const color =
    score >= 75
      ? "bg-teal-500"
      : score >= 50
      ? "bg-amber-500"
      : "bg-rose-500";
  return (
    <div className={cn("h-1.5 rounded-full bg-slate-800 overflow-hidden", className)}>
      <div
        className={cn("h-full rounded-full transition-all", color)}
        style={{ width: `${score}%` }}
      />
    </div>
  );
}

function ScoreBadge({ score }: { score: number }) {
  const cls =
    score >= 75
      ? "border-teal-600/40 bg-teal-600/10 text-teal-400"
      : score >= 50
      ? "border-amber-600/40 bg-amber-600/10 text-amber-400"
      : "border-rose-600/40 bg-rose-600/10 text-rose-400";
  return (
    <Badge variant="outline" className={cn("text-xs font-bold shrink-0", cls)}>
      {score}%
    </Badge>
  );
}

function parseSkills(raw: string | null): string[] {
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return "";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export default function InterviewsClient({ initialJobs, initialCandidates }: Props) {
  const [selectedJobId, setSelectedJobId] = useState<string>("all");
  const [leftSearch, setLeftSearch] = useState("");
  const [rightSearch, setRightSearch] = useState("");
  const [scoreFilter, setScoreFilter] = useState<ScoreFilter>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Job lookup map
  const jobMap = useMemo(() => {
    const m: Record<string, Job> = {};
    initialJobs.forEach((j) => (m[j.id] = j));
    return m;
  }, [initialJobs]);

  // Filter by selected job
  const jobFiltered = useMemo(
    () =>
      selectedJobId === "all"
        ? initialCandidates
        : initialCandidates.filter((c) => c.jobId === selectedJobId),
    [initialCandidates, selectedJobId]
  );

  // Left panel: all invited candidates
  const invitedCandidates = useMemo(() => {
    const q = leftSearch.toLowerCase();
    return jobFiltered.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.currentRole?.toLowerCase().includes(q)
    );
  }, [jobFiltered, leftSearch]);

  // Right panel: only completed interviews
  const interviewedCandidates = useMemo(() => {
    const q = rightSearch.toLowerCase();
    return jobFiltered.filter((c) => {
      if (!c.callId) return false;
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.email?.toLowerCase().includes(q) &&
        !c.currentRole?.toLowerCase().includes(q)
      )
        return false;
      if (scoreFilter === "high" && (c.overallScore ?? 0) < 75) return false;
      if (
        scoreFilter === "mid" &&
        ((c.overallScore ?? 0) < 50 || (c.overallScore ?? 0) >= 75)
      )
        return false;
      if (scoreFilter === "low" && (c.overallScore ?? 0) >= 50) return false;
      return true;
    });
  }, [jobFiltered, rightSearch, scoreFilter]);

  const selectedJob = selectedJobId !== "all" ? jobMap[selectedJobId] : null;

  const SCORE_FILTER_LABELS: Record<ScoreFilter, string> = {
    all: "All Scores",
    high: "75%+ (Strong)",
    mid: "50–74% (Fair)",
    low: "< 50% (Weak)",
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* ── Page header ── */}
      <div className="px-6 pt-6 pb-4 border-b border-slate-800 shrink-0">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-white">Interviews</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Track invited candidates and their interview results
            </p>
          </div>

          {/* Job selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white hover:border-slate-600 transition-colors min-w-[200px] justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <Briefcase className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">
                    {selectedJob ? selectedJob.title : "All Jobs"}
                  </span>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => setSelectedJobId("all")}>
                <span className="font-medium">All Jobs</span>
              </DropdownMenuItem>
              {initialJobs.map((j) => (
                <DropdownMenuItem
                  key={j.id}
                  onClick={() => setSelectedJobId(j.id)}
                  className="flex flex-col items-start gap-0"
                >
                  <span className="font-medium truncate w-full">{j.title}</span>
                  {j.department && (
                    <span className="text-xs text-slate-500">{j.department}</span>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* ── Two-column grid ── */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-0 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
        {/* ── LEFT: Invited Candidates ── */}
        <div className="flex flex-col min-h-0">
          {/* Panel header */}
          <div className="px-5 py-3 border-b border-slate-800 shrink-0">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-600/15 border border-violet-600/30">
                  <Mail className="h-3.5 w-3.5 text-violet-400" />
                </div>
                <span className="text-sm font-semibold text-white">Invited</span>
                <Badge
                  variant="outline"
                  className="border-violet-600/30 bg-violet-600/10 text-violet-400 text-xs"
                >
                  {invitedCandidates.length}
                </Badge>
              </div>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
              <Input
                value={leftSearch}
                onChange={(e) => setLeftSearch(e.target.value)}
                placeholder="Search by name, email, role…"
                className="pl-8 h-8 bg-slate-900 border-slate-800 text-sm text-white placeholder:text-slate-600 focus-visible:ring-violet-500/30"
              />
            </div>
          </div>

          {/* Candidate list */}
          <ScrollArea className="flex-1">
            <div className="px-4 py-3 flex flex-col gap-2.5">
              {invitedCandidates.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-800 bg-slate-900">
                    <Users className="h-5 w-5 text-slate-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">
                      No invited candidates
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Go to Jobs → Find Candidates to send invites
                    </p>
                  </div>
                </div>
              )}

              {invitedCandidates.map((c) => {
                const skills = parseSkills(c.skills);
                const hasInterview = !!c.callId;
                const jobTitle = c.jobId ? jobMap[c.jobId]?.title : null;

                return (
                  <div
                    key={c.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5 flex flex-col gap-2.5 hover:border-slate-700 transition-colors"
                  >
                    {/* Top row */}
                    <div className="flex items-start gap-3">
                      <div
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-gradient-to-br text-xs font-bold",
                          getAvatarColor(c.name)
                        )}
                      >
                        {getInitials(c.name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white truncate">
                          {c.name}
                        </p>
                        {c.currentRole && (
                          <p className="text-xs text-slate-400 truncate">
                            {c.currentRole}
                          </p>
                        )}
                      </div>
                      {/* Status chip */}
                      {hasInterview ? (
                        <Badge
                          variant="outline"
                          className="border-teal-600/40 bg-teal-600/10 text-teal-400 text-[10px] shrink-0"
                        >
                          Completed
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="border-amber-600/40 bg-amber-600/10 text-amber-400 text-[10px] shrink-0"
                        >
                          Pending
                        </Badge>
                      )}
                    </div>

                    {/* Meta */}
                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                      {c.email && (
                        <span className="flex items-center gap-1 text-[10px] text-slate-500">
                          <Mail className="h-3 w-3" />
                          {c.email}
                        </span>
                      )}
                      {c.location && (
                        <span className="flex items-center gap-1 text-[10px] text-slate-500">
                          <MapPin className="h-3 w-3" />
                          {c.location}
                        </span>
                      )}
                      {c.experience && (
                        <span className="flex items-center gap-1 text-[10px] text-slate-500">
                          <Clock className="h-3 w-3" />
                          {c.experience}
                        </span>
                      )}
                    </div>

                    {/* Skills */}
                    {skills.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {skills.slice(0, 4).map((s) => (
                          <span
                            key={s}
                            className="rounded-full px-2 py-0.5 text-[10px] border border-slate-700 bg-slate-800/60 text-slate-500"
                          >
                            {s}
                          </span>
                        ))}
                        {skills.length > 4 && (
                          <span className="text-[10px] text-slate-600">
                            +{skills.length - 4}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-1 border-t border-slate-800">
                      {jobTitle && (
                        <span className="flex items-center gap-1 text-[10px] text-slate-600">
                          <Briefcase className="h-3 w-3" />
                          {jobTitle}
                        </span>
                      )}
                      {c.invitedAt && (
                        <span className="text-[10px] text-slate-600 ml-auto">
                          Invited{" "}
                          {formatDistanceToNow(new Date(c.invitedAt), {
                            addSuffix: true,
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </div>

        {/* ── RIGHT: Interview Results ── */}
        <div className="flex flex-col min-h-0">
          {/* Panel header */}
          <div className="px-5 py-3 border-b border-slate-800 shrink-0">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-600/15 border border-teal-600/30">
                  <BarChart3 className="h-3.5 w-3.5 text-teal-400" />
                </div>
                <span className="text-sm font-semibold text-white">
                  Interview Results
                </span>
                <Badge
                  variant="outline"
                  className="border-teal-600/30 bg-teal-600/10 text-teal-400 text-xs"
                >
                  {interviewedCandidates.length}
                </Badge>
              </div>

              {/* Score filter */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-[11px] text-slate-400 hover:border-slate-700 hover:text-white transition-colors">
                    <SlidersHorizontal className="h-3 w-3" />
                    {SCORE_FILTER_LABELS[scoreFilter]}
                    <ChevronDown className="h-3 w-3" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  {(Object.keys(SCORE_FILTER_LABELS) as ScoreFilter[]).map(
                    (k) => (
                      <DropdownMenuItem
                        key={k}
                        onClick={() => setScoreFilter(k)}
                        className={
                          scoreFilter === k ? "text-teal-400" : undefined
                        }
                      >
                        {SCORE_FILTER_LABELS[k]}
                      </DropdownMenuItem>
                    )
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
              <Input
                value={rightSearch}
                onChange={(e) => setRightSearch(e.target.value)}
                placeholder="Search by name, email, role…"
                className="pl-8 h-8 bg-slate-900 border-slate-800 text-sm text-white placeholder:text-slate-600 focus-visible:ring-teal-500/30"
              />
            </div>
          </div>

          {/* Results list */}
          <ScrollArea className="flex-1">
            <div className="px-4 py-3 flex flex-col gap-2.5">
              {interviewedCandidates.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-800 bg-slate-900">
                    <Mic className="h-5 w-5 text-slate-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">
                      No completed interviews
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Interviews will appear here once candidates complete their
                      session
                    </p>
                  </div>
                </div>
              )}

              {interviewedCandidates.map((c) => {
                const isExpanded = expandedId === c.id;
                const jobTitle = c.jobId ? jobMap[c.jobId]?.title : null;

                return (
                  <div
                    key={c.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden transition-colors hover:border-slate-700"
                  >
                    {/* Card body */}
                    <div className="p-3.5 flex flex-col gap-2.5">
                      {/* Top row */}
                      <div className="flex items-start gap-3">
                        <div
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-gradient-to-br text-xs font-bold",
                            getAvatarColor(c.name)
                          )}
                        >
                          {getInitials(c.name)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            {c.name}
                          </p>
                          {c.currentRole && (
                            <p className="text-xs text-slate-400 truncate">
                              {c.currentRole}
                            </p>
                          )}
                        </div>
                        {c.overallScore !== null && (
                          <ScoreBadge score={c.overallScore} />
                        )}
                      </div>

                      {/* Overall score bar */}
                      {c.overallScore !== null && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] text-slate-500">
                              Overall Score
                            </span>
                            <span className="text-[10px] font-semibold text-slate-400">
                              {c.overallScore}%
                            </span>
                          </div>
                          <ScoreBar score={c.overallScore} />
                        </div>
                      )}

                      {/* Score trio */}
                      {(c.communicationScore !== null ||
                        c.technicalScore !== null ||
                        c.cultureFitScore !== null) && (
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { label: "Communication", val: c.communicationScore },
                            { label: "Technical", val: c.technicalScore },
                            { label: "Culture Fit", val: c.cultureFitScore },
                          ].map(({ label, val }) => (
                            <div
                              key={label}
                              className="flex flex-col gap-1 rounded-lg border border-slate-800 bg-slate-950/60 px-2.5 py-2"
                            >
                              <span className="text-[9px] text-slate-500 leading-none">
                                {label}
                              </span>
                              <span
                                className={cn(
                                  "text-sm font-bold leading-none",
                                  val === null
                                    ? "text-slate-600"
                                    : val >= 75
                                    ? "text-teal-400"
                                    : val >= 50
                                    ? "text-amber-400"
                                    : "text-rose-400"
                                )}
                              >
                                {val !== null ? `${val}%` : "—"}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-1 border-t border-slate-800">
                        <div className="flex items-center gap-3">
                          {jobTitle && (
                            <span className="flex items-center gap-1 text-[10px] text-slate-600">
                              <Briefcase className="h-3 w-3" />
                              {jobTitle}
                            </span>
                          )}
                          {c.durationSeconds && (
                            <span className="flex items-center gap-1 text-[10px] text-slate-600">
                              <Clock className="h-3 w-3" />
                              {formatDuration(c.durationSeconds)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {c.callEndedAt && (
                            <span className="text-[10px] text-slate-600">
                              {format(new Date(c.callEndedAt), "MMM d, yyyy")}
                            </span>
                          )}
                          {/* Expand toggle */}
                          {(c.aiSummary || c.transcript) && (
                            <button
                              onClick={() =>
                                setExpandedId(isExpanded ? null : c.id)
                              }
                              className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-teal-400 transition-colors"
                            >
                              <MessageSquare className="h-3 w-3" />
                              {isExpanded ? (
                                <>
                                  Less <ChevronUp className="h-3 w-3" />
                                </>
                              ) : (
                                <>
                                  Details <ChevronDown className="h-3 w-3" />
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Expandable: AI summary + transcript */}
                    {isExpanded && (
                      <div className="border-t border-slate-800 px-3.5 py-3 flex flex-col gap-3 bg-slate-950/40">
                        {c.aiSummary && (
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                              AI Summary
                            </p>
                            <p className="text-xs text-slate-400 leading-relaxed">
                              {c.aiSummary}
                            </p>
                          </div>
                        )}
                        {c.transcript && (
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                              Transcript
                            </p>
                            <div className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2.5 max-h-48 overflow-y-auto">
                              <p className="text-[11px] text-slate-500 leading-relaxed whitespace-pre-wrap font-mono">
                                {c.transcript}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
