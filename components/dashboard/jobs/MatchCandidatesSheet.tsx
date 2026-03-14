"use client";

import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Loader2, Sparkles, Users, MapPin, Clock, Mail,
  CheckSquare, Square, Send, ArrowLeft, Link2, Copy, Check,
  Monitor, Code2, UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

type MatchedCandidate = {
  id: string;
  name: string;
  email: string | null;
  currentRole: string | null;
  location: string | null;
  experience: string | null;
  skills: string | null;
  status: string;
  matchScore: number;
  matchedSkills: string[];
  reason: string | null;
};

type InterviewType = "screening" | "tech" | "hr_final";

const INTERVIEW_TYPES: { value: InterviewType; label: string; description: string; icon: React.ReactNode }[] = [
  {
    value: "screening",
    label: "Screening Interview",
    description: "Initial fit & culture check",
    icon: <Monitor className="h-4 w-4" />,
  },
  {
    value: "tech",
    label: "Technical Interview",
    description: "Skills & problem-solving assessment",
    icon: <Code2 className="h-4 w-4" />,
  },
  {
    value: "hr_final",
    label: "HR Final Interview",
    description: "Offer discussion & final decision",
    icon: <UserCheck className="h-4 w-4" />,
  },
];

type Props = {
  jobId: string | null;
  jobTitle: string;
  open: boolean;
  onOpenChange: (v: boolean) => void;
};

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

function scoreColor(score: number) {
  if (score >= 75) return "border-teal-600/40 bg-teal-600/15 text-teal-400";
  if (score >= 50) return "border-blue-600/40 bg-blue-600/15 text-blue-400";
  if (score >= 25) return "border-amber-600/40 bg-amber-600/15 text-amber-400";
  return "border-slate-700 bg-slate-800/60 text-slate-500";
}

function generateInterviewLink(jobId: string, type: InterviewType): string {
  const base = typeof window !== "undefined" ? window.location.origin : "https://recruitai.app";
  const token = btoa(`${jobId}-${type}-${Date.now()}`).replace(/=/g, "").slice(0, 16);
  const created = Date.now();
  return `${base}/interview/${jobId}?type=${type}&token=${token}&created=${created}`;
}

export default function MatchCandidatesSheet({ jobId, jobTitle, open, onOpenChange }: Props) {
  const [matches, setMatches] = useState<MatchedCandidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiPowered, setAiPowered] = useState(false);

  // Selection state
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // Step: "select" | "invite"
  const [step, setStep] = useState<"select" | "invite">("select");

  // Invite step state
  const [interviewType, setInterviewType] = useState<InterviewType>("screening");
  const [interviewLink, setInterviewLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !jobId) return;
    setLoading(true);
    setMatches([]);
    setSelected(new Set());
    setStep("select");
    setSent(false);

    fetch(`/api/jobs/${jobId}/match`)
      .then((r) => r.json())
      .then((data) => {
        setMatches(data.matches ?? []);
        setAiPowered(data.aiPowered ?? false);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [open, jobId]);

  // Regenerate link when type or jobId changes
  useEffect(() => {
    if (jobId && step === "invite") {
      setInterviewLink(generateInterviewLink(jobId, interviewType));
      setCopied(false);
    }
  }, [interviewType, jobId, step]);

  function parseSkills(raw: string | null): string[] {
    if (!raw) return [];
    try { return JSON.parse(raw); } catch { return raw.split(",").map((s) => s.trim()).filter(Boolean); }
  }

  const allSelected = matches.length > 0 && selected.size === matches.length;
  const someSelected = selected.size > 0 && !allSelected;

  function toggleAll() {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(matches.map((c) => c.id)));
    }
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleGoToInvite() {
    if (!jobId) return;
    setInterviewType("screening");
    setInterviewLink(generateInterviewLink(jobId, "screening"));
    setCopied(false);
    setSent(false);
    setStep("invite");
  }

  function handleCopyLink() {
    navigator.clipboard.writeText(interviewLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  async function handleSendInvite() {
    setSending(true);
    setSendError(null);
    try {
      const candidatesWithEmail = selectedCandidates.filter((c) => c.email);
      const res = await fetch("/api/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidates: candidatesWithEmail.map((c) => ({ id: c.id, name: c.name, email: c.email })),
          jobTitle,
          interviewType,
          interviewLink,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data?.details ?? data?.error ?? "Failed to send invites";
        setSendError(msg);
        console.error("[invites]", msg, data);
        return;
      }
      setSent(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unexpected error";
      setSendError(msg);
      console.error("[invites]", err);
    } finally {
      setSending(false);
    }
  }

  const selectedCandidates = matches.filter((c) => selected.has(c.id));

  /* ─── STEP 2: Invite ─── */
  if (step === "invite") {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-[420px] sm:w-[480px] bg-[#0d1117] border-slate-800 text-white flex flex-col p-0">
          {/* Header */}
          <SheetHeader className="px-5 py-4 border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-2">
              <button
                onClick={() => { setStep("select"); setSent(false); setSendError(null); }}
                className="flex items-center justify-center h-7 w-7 rounded-lg border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition-colors shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <div className="min-w-0">
                <SheetTitle className="text-white text-sm font-semibold">Send Interview Invite</SheetTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selected.size} candidate{selected.size !== 1 ? "s" : ""} selected
                </p>
              </div>
            </div>
          </SheetHeader>

          <ScrollArea className="flex-1">
            <div className="px-5 py-5 flex flex-col gap-6">

              {/* Selected candidates preview */}
              <div>
                <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Selected Candidates</p>
                <div className="flex flex-col gap-1.5">
                  {selectedCandidates.map((c) => (
                    <div key={c.id} className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2">
                      <div className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-md border bg-gradient-to-br text-[10px] font-bold", getAvatarColor(c.name))}>
                        {getInitials(c.name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-white truncate">{c.name}</p>
                        {c.email && <p className="text-[10px] text-slate-500 truncate">{c.email}</p>}
                      </div>
                      <Badge variant="outline" className={cn("text-[10px] font-bold shrink-0", scoreColor(c.matchScore))}>
                        {c.matchScore}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interview type */}
              <div>
                <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">Interview Type</p>
                <div className="flex flex-col gap-2">
                  {INTERVIEW_TYPES.map((t) => (
                    <button
                      key={t.value}
                      onClick={() => setInterviewType(t.value)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all",
                        interviewType === t.value
                          ? "border-violet-600/60 bg-violet-600/10 text-white"
                          : "border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700 hover:text-white"
                      )}
                    >
                      <span className={cn("shrink-0", interviewType === t.value ? "text-violet-400" : "text-slate-500")}>
                        {t.icon}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium leading-none">{t.label}</p>
                        <p className="text-[11px] text-slate-500 mt-1">{t.description}</p>
                      </div>
                      <div className={cn(
                        "h-4 w-4 shrink-0 rounded-full border-2 transition-all",
                        interviewType === t.value
                          ? "border-violet-500 bg-violet-500"
                          : "border-slate-700 bg-transparent"
                      )} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Auto-generated interview link */}
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <Link2 className="h-3.5 w-3.5 text-teal-500" />
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Interview Link</p>
                  <Badge variant="outline" className="border-teal-600/30 bg-teal-600/10 text-teal-400 text-[10px] ml-auto">
                    Auto-generated
                  </Badge>
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2.5">
                  <p className="flex-1 text-[11px] text-slate-400 truncate font-mono">{interviewLink}</p>
                  <button
                    onClick={handleCopyLink}
                    className="shrink-0 flex items-center gap-1 text-[10px] font-medium text-slate-500 hover:text-teal-400 transition-colors"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-teal-400" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <p className="text-[10px] text-slate-600 mt-1.5 pl-0.5">
                  Candidates will use this link to join their interview session.
                </p>
              </div>

              {/* Error banner */}
              {sendError && (
                <div className="rounded-xl border border-rose-600/30 bg-rose-600/10 px-4 py-3 flex items-start gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-600/20 border border-rose-600/30 mt-0.5">
                    <span className="text-rose-400 text-xs font-bold">!</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-rose-300">Failed to send invites</p>
                    <p className="text-[11px] text-rose-500 mt-0.5 break-all">{sendError}</p>
                  </div>
                </div>
              )}

              {/* Sent confirmation */}
              {sent && (
                <div className="rounded-xl border border-teal-600/30 bg-teal-600/10 px-4 py-3 flex items-center gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-600/20 border border-teal-600/30">
                    <Check className="h-3.5 w-3.5 text-teal-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-teal-300">Invites sent!</p>
                    <p className="text-[11px] text-teal-600 mt-0.5">
                      {selected.size} candidate{selected.size !== 1 ? "s" : ""} will receive the interview link by email.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Footer */}
          {!sent && (
            <div className="px-5 py-4 border-t border-slate-800 shrink-0">
              <Button
                onClick={handleSendInvite}
                disabled={sending}
                className="w-full bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium h-10 gap-2"
              >
                {sending ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</>
                ) : (
                  <><Send className="h-4 w-4" /> Send Invite to {selected.size} Candidate{selected.size !== 1 ? "s" : ""}</>
                )}
              </Button>
            </div>
          )}

          {sent && (
            <div className="px-5 py-4 border-t border-slate-800 shrink-0">
              <Button
                onClick={() => { onOpenChange(false); }}
                className="w-full bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium h-10"
              >
                Done
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    );
  }

  /* ─── STEP 1: Select Candidates ─── */
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[420px] sm:w-[480px] bg-[#0d1117] border-slate-800 text-white flex flex-col p-0">
        <SheetHeader className="px-5 py-4 border-b border-slate-800 shrink-0">
          <SheetTitle className="text-white text-sm font-semibold">Matching Candidates</SheetTitle>
          <p className="text-xs text-slate-500 mt-0.5 truncate">for {jobTitle}</p>
          {!loading && matches.length > 0 && (
            <div className="flex items-center gap-1.5 mt-2">
              {aiPowered ? (
                <Badge variant="outline" className="border-teal-600/30 bg-teal-600/10 text-teal-400 text-[10px] gap-1">
                  <Sparkles className="h-3 w-3" /> AI Ranked
                </Badge>
              ) : (
                <Badge variant="outline" className="border-slate-700 text-slate-500 text-[10px]">
                  Keyword Match
                </Badge>
              )}
              <span className="text-xs text-slate-500">{matches.length} candidate{matches.length !== 1 ? "s" : ""} found</span>

              {/* Select All toggle */}
              <button
                onClick={toggleAll}
                className="ml-auto flex items-center gap-1.5 text-[11px] font-medium text-slate-400 hover:text-white transition-colors"
              >
                {allSelected ? (
                  <CheckSquare className="h-3.5 w-3.5 text-violet-400" />
                ) : someSelected ? (
                  <CheckSquare className="h-3.5 w-3.5 text-slate-600" />
                ) : (
                  <Square className="h-3.5 w-3.5" />
                )}
                {allSelected ? "Deselect all" : "Select all"}
              </button>
            </div>
          )}
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="px-4 py-4 flex flex-col gap-3">
            {loading && (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <Loader2 className="h-6 w-6 text-teal-500 animate-spin" />
                <p className="text-sm text-slate-500">Finding best matches…</p>
              </div>
            )}

            {!loading && matches.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-800 bg-slate-900">
                  <Users className="h-5 w-5 text-slate-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">No candidates yet</p>
                  <p className="text-xs text-slate-500 mt-1">Add candidates from the Candidates page first</p>
                </div>
              </div>
            )}

            {!loading && matches.map((c, i) => {
              const skills = parseSkills(c.skills);
              const isSelected = selected.has(c.id);
              return (
                <div
                  key={c.id}
                  onClick={() => toggleOne(c.id)}
                  className={cn(
                    "rounded-xl border p-3.5 flex flex-col gap-3 transition-all cursor-pointer",
                    isSelected
                      ? "border-violet-600/50 bg-violet-600/8 ring-1 ring-violet-600/20"
                      : "border-slate-800 bg-slate-900/50 hover:border-slate-700"
                  )}
                >
                  {/* Header row */}
                  <div className="flex items-start gap-3">
                    {/* Checkbox */}
                    <div className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded border mt-0.5 transition-all",
                      isSelected ? "border-violet-500 bg-violet-600" : "border-slate-700 bg-slate-800"
                    )}>
                      {isSelected && <Check className="h-2.5 w-2.5 text-white" />}
                    </div>

                    {/* Rank */}
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[10px] font-bold text-slate-400 mt-0.5">
                      {i + 1}
                    </div>

                    {/* Avatar */}
                    <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-gradient-to-br text-xs font-bold", getAvatarColor(c.name))}>
                      {getInitials(c.name)}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{c.name}</p>
                      {c.currentRole && <p className="text-xs text-slate-400 truncate">{c.currentRole}</p>}
                    </div>

                    {/* Score */}
                    <Badge variant="outline" className={cn("text-xs font-bold shrink-0", scoreColor(c.matchScore))}>
                      {c.matchScore}%
                    </Badge>
                  </div>

                  {/* Match bar */}
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={cn("h-full rounded-full transition-all", c.matchScore >= 75 ? "bg-teal-500" : c.matchScore >= 50 ? "bg-blue-500" : "bg-amber-500")}
                      style={{ width: `${c.matchScore}%` }}
                    />
                  </div>

                  {/* Meta */}
                  <div className="flex flex-wrap gap-x-3 gap-y-1">
                    {c.email && <span className="flex items-center gap-1 text-[10px] text-slate-500"><Mail className="h-3 w-3" />{c.email}</span>}
                    {c.location && <span className="flex items-center gap-1 text-[10px] text-slate-500"><MapPin className="h-3 w-3" />{c.location}</span>}
                    {c.experience && <span className="flex items-center gap-1 text-[10px] text-slate-500"><Clock className="h-3 w-3" />{c.experience}</span>}
                  </div>

                  {/* Matched skills */}
                  {(c.matchedSkills?.length > 0 || skills.length > 0) && (
                    <div className="flex flex-wrap gap-1">
                      {(c.matchedSkills?.length > 0 ? c.matchedSkills : skills).slice(0, 5).map((s) => {
                        const isMatched = c.matchedSkills?.includes(s);
                        return (
                          <span key={s} className={cn("rounded-full px-2 py-0.5 text-[10px] border",
                            isMatched
                              ? "border-teal-600/40 bg-teal-600/10 text-teal-400"
                              : "border-slate-700 bg-slate-800/60 text-slate-500"
                          )}>
                            {s}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* AI reason */}
                  {c.reason && (
                    <p className="text-[10px] text-slate-500 leading-relaxed border-t border-slate-800 pt-2 italic">
                      {c.reason}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>

        {/* Sticky footer — Send Invites */}
        {selected.size > 0 && (
          <div className="px-4 py-3.5 border-t border-slate-800 shrink-0 bg-[#0d1117]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-400">
                <span className="font-semibold text-white">{selected.size}</span> candidate{selected.size !== 1 ? "s" : ""} selected
              </span>
              <Button
                onClick={handleGoToInvite}
                size="sm"
                className="bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium h-8 gap-1.5 px-4"
              >
                <Send className="h-3.5 w-3.5" />
                Send Invites
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}