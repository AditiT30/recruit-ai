"use client";

import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Sparkles, Users, MapPin, Clock, Mail } from "lucide-react";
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

export default function MatchCandidatesSheet({ jobId, jobTitle, open, onOpenChange }: Props) {
  const [matches, setMatches] = useState<MatchedCandidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiPowered, setAiPowered] = useState(false);

  useEffect(() => {
    if (!open || !jobId) return;
    setLoading(true);
    setMatches([]);

    fetch(`/api/jobs/${jobId}/match`)
      .then((r) => r.json())
      .then((data) => {
        setMatches(data.matches ?? []);
        setAiPowered(data.aiPowered ?? false);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [open, jobId]);

  function parseSkills(raw: string | null): string[] {
    if (!raw) return [];
    try { return JSON.parse(raw); } catch { return raw.split(",").map((s) => s.trim()).filter(Boolean); }
  }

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
              return (
                <div key={c.id} className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5 flex flex-col gap-3 hover:border-slate-700 transition-colors">
                  {/* Header row */}
                  <div className="flex items-start gap-3">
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
      </SheetContent>
    </Sheet>
  );
}
