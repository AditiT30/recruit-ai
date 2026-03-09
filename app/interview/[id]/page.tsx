"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Mic,
  Clock,
  Briefcase,
  Building2,
  CalendarDays,
  ShieldCheck,
  ChevronRight,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

// Placeholder interview details — replace with real DB fetch once wired up
const INTERVIEW_PLACEHOLDER = {
  role: "Senior Frontend Engineer",
  company: "Acme Corp",
  duration: "20–30 minutes",
  scheduledDate: "To be confirmed",
  type: "AI Voice Screening",
  rounds: "Round 1 — Initial Screening",
  topics: ["Problem Solving", "React & TypeScript", "System Design Basics", "Culture Fit"],
  instructions: [
    "Find a quiet place with a stable internet connection.",
    "Speak clearly — the AI interviewer will listen and respond in real-time.",
    "You can ask for a question to be repeated at any time.",
    "The session will be recorded for review by the hiring team.",
  ],
};

export default function InterviewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");

  function handleStart() {
    if (!fullName.trim()) {
      setError("Please enter your full name to continue.");
      return;
    }
    setError("");
    router.push(`/interview/${id}/session?name=${encodeURIComponent(fullName.trim())}`);
  }

  return (
    <div className="min-h-screen bg-[#080910] text-white flex flex-col">
      {/* ── App Header ── */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-[#080910]/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-cyan-600 shadow-lg shadow-teal-500/30">
              <Mic className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-semibold tracking-tight">RecruitAI</span>
          </Link>
          <div className="ml-auto">
            <Badge
              variant="outline"
              className="border-teal-600/40 bg-teal-600/10 text-teal-400 text-xs"
            >
              AI Interview Portal
            </Badge>
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
        {/* Glow orbs */}
        <div className="pointer-events-none fixed top-1/4 left-1/4 h-96 w-96 rounded-full bg-teal-500/5 blur-3xl" />
        <div className="pointer-events-none fixed bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-cyan-500/5 blur-3xl" />

        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          {/* ── Left: Interview Details ── */}
          <div className="flex flex-col gap-5">
            {/* Hero card */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-widest text-teal-400 mb-1">
                    {INTERVIEW_PLACEHOLDER.rounds}
                  </p>
                  <h1 className="text-2xl font-bold text-white leading-snug">
                    {INTERVIEW_PLACEHOLDER.role}
                  </h1>
                </div>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500/20 to-cyan-600/20 border border-teal-600/20">
                  <Mic className="h-5 w-5 text-teal-400" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { icon: Building2, label: "Company", value: INTERVIEW_PLACEHOLDER.company },
                  { icon: Clock, label: "Duration", value: INTERVIEW_PLACEHOLDER.duration },
                  { icon: Briefcase, label: "Type", value: INTERVIEW_PLACEHOLDER.type },
                  { icon: CalendarDays, label: "Date", value: INTERVIEW_PLACEHOLDER.scheduledDate },
                ].map(({ icon: Icon, label, value }) => (
                  <div
                    key={label}
                    className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <Icon className="h-3.5 w-3.5 text-slate-500" />
                      <span className="text-[10px] uppercase tracking-wider text-slate-500">{label}</span>
                    </div>
                    <p className="text-sm font-medium text-slate-200">{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Topics */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <h2 className="mb-4 text-sm font-semibold text-white">Topics Covered</h2>
              <div className="flex flex-wrap gap-2">
                {INTERVIEW_PLACEHOLDER.topics.map((topic) => (
                  <span
                    key={topic}
                    className="rounded-full border border-slate-700 bg-slate-800/60 px-3 py-1 text-xs text-slate-300"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>

            {/* Instructions */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck className="h-4 w-4 text-teal-400" />
                <h2 className="text-sm font-semibold text-white">Before You Begin</h2>
              </div>
              <ul className="flex flex-col gap-3">
                {INTERVIEW_PLACEHOLDER.instructions.map((instruction, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-400">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-600/15 text-[10px] font-bold text-teal-400">
                      {i + 1}
                    </span>
                    {instruction}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* ── Right: Join Card ── */}
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sticky top-20">
              <h2 className="mb-1 text-base font-semibold text-white">Ready to join?</h2>
              <p className="mb-6 text-sm text-slate-400">
                Enter your full name as it appears on your resume to get started.
              </p>

              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="fullName" className="text-xs text-slate-400">
                    Full Name
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <Input
                      id="fullName"
                      placeholder="e.g. Jane Smith"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (error) setError("");
                      }}
                      onKeyDown={(e) => e.key === "Enter" && handleStart()}
                      className="pl-9 bg-slate-950/60 border-slate-700 text-white placeholder:text-slate-600 focus-visible:ring-teal-600/50 focus-visible:border-teal-600/50"
                    />
                  </div>
                  {error && <p className="text-xs text-red-400">{error}</p>}
                </div>

                <Button
                  onClick={handleStart}
                  className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white font-semibold shadow-lg shadow-teal-600/20"
                >
                  Start Interview
                  <ChevronRight className="ml-1.5 h-4 w-4" />
                </Button>
              </div>

              <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/40 p-3">
                <Mic className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                <p className="text-xs text-slate-400 leading-relaxed">
                  This is an AI-powered voice interview. Make sure your microphone is enabled before clicking Start.
                </p>
              </div>

              <p className="mt-4 text-center text-[11px] text-slate-600">
                Interview ID: <span className="font-mono text-slate-500">{id}</span>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 py-4 text-center text-xs text-slate-600">
        Powered by{" "}
        <Link href="/" className="text-teal-500 hover:text-teal-400 transition-colors">
          RecruitAI
        </Link>{" "}
        — AI Voice Screening
      </footer>
    </div>
  );
}
