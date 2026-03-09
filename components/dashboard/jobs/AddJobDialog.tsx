"use client";

import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Sparkles, Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Job = {
  id: string;
  title: string;
  department: string | null;
  location: string | null;
  jobType: string | null;
  experienceLevel: string | null;
  salaryMin: string | null;
  salaryMax: string | null;
  description: string | null;
  requirements: string | null;
  skills: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSuccess: (job: Job) => void;
};

const JOB_TYPES = ["full-time", "part-time", "contract", "internship"] as const;
const EXP_LEVELS = ["entry", "mid", "senior", "lead", "executive"] as const;

const EMPTY = {
  title: "", department: "", location: "",
  jobType: "", experienceLevel: "",
  salaryMin: "", salaryMax: "",
  description: "", requirements: "", skills: "",
};

export default function AddJobDialog({ open, onOpenChange, onSuccess }: Props) {
  const [aiTitle, setAiTitle] = useState("");
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [titleError, setTitleError] = useState("");

  function reset() {
    setAiTitle(""); setGenerating(false); setGenError("");
    setForm(EMPTY); setSaving(false); setTitleError("");
  }

  function field(k: keyof typeof EMPTY, v: string) {
    setForm((p) => ({ ...p, [k]: v }));
    if (k === "title") setTitleError("");
  }

  async function handleGenerate() {
    if (!aiTitle.trim()) return;
    setGenerating(true); setGenError("");
    try {
      const res = await fetch("/api/jobs/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: aiTitle.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setForm({
        title: data.title ?? aiTitle,
        department: data.department ?? "",
        location: data.location ?? "",
        jobType: data.jobType ?? "",
        experienceLevel: data.experienceLevel ?? "",
        salaryMin: data.salaryMin ?? "",
        salaryMax: data.salaryMax ?? "",
        description: data.description ?? "",
        requirements: data.requirements ?? "",
        skills: Array.isArray(data.skills) ? data.skills.join(", ") : (data.skills ?? ""),
      });
    } catch (err: unknown) {
      setGenError(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave() {
    if (!form.title.trim()) { setTitleError("Job title is required"); return; }
    setSaving(true);
    try {
      const skillsArr = form.skills ? form.skills.split(",").map((s) => s.trim()).filter(Boolean) : [];
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, skills: skillsArr }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onSuccess(data);
      reset();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) reset(); onOpenChange(v); }}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[#0d1117] border-slate-800 text-white p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-slate-800 sticky top-0 bg-[#0d1117] z-10">
          <DialogTitle className="text-base font-semibold">New Job Posting</DialogTitle>
        </DialogHeader>

        <div className="px-6 py-5 flex flex-col gap-6">
          {/* ── AI Generate ── */}
          <div className="rounded-xl border border-teal-600/20 bg-teal-600/5 p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-teal-400" />
              <p className="text-sm font-medium text-teal-300">Fill with AI</p>
              <span className="text-xs text-slate-500 ml-1">— just enter the job title</span>
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="e.g. Senior Backend Engineer"
                value={aiTitle}
                onChange={(e) => { setAiTitle(e.target.value); setGenError(""); }}
                onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
                className="bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-600 flex-1"
              />
              <Button
                onClick={handleGenerate}
                disabled={generating || !aiTitle.trim()}
                className="bg-teal-600 hover:bg-teal-500 text-white gap-2 shrink-0"
              >
                {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {generating ? "Generating…" : "Generate"}
              </Button>
            </div>
            {genError && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-600/25 bg-amber-600/10 px-3 py-2 text-xs text-amber-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                {genError}
              </div>
            )}
          </div>

          <Separator className="bg-slate-800" />

          {/* ── Form ── */}
          <div className="flex flex-col gap-4">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Job Details</p>

            {/* Title */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-slate-400">Job Title <span className="text-red-400">*</span></Label>
              <Input placeholder="e.g. Senior Frontend Engineer" value={form.title}
                onChange={(e) => field("title", e.target.value)}
                className={cn("bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-600", titleError && "border-red-500/60")} />
              {titleError && <p className="text-xs text-red-400">{titleError}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Department */}
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-slate-400">Department</Label>
                <Input placeholder="e.g. Engineering" value={form.department}
                  onChange={(e) => field("department", e.target.value)}
                  className="bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-600" />
              </div>

              {/* Location */}
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-slate-400">Location</Label>
                <Input placeholder="e.g. Remote / NYC" value={form.location}
                  onChange={(e) => field("location", e.target.value)}
                  className="bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-600" />
              </div>

              {/* Job Type */}
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-slate-400">Job Type</Label>
                <div className="flex flex-wrap gap-1.5">
                  {JOB_TYPES.map((t) => (
                    <button key={t} onClick={() => field("jobType", form.jobType === t ? "" : t)}
                      className={cn("rounded-full px-3 py-1 text-xs border capitalize transition-colors",
                        form.jobType === t
                          ? "border-teal-600/50 bg-teal-600/15 text-teal-400"
                          : "border-slate-700 text-slate-500 hover:border-slate-600 hover:text-slate-300"
                      )}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Experience Level */}
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-slate-400">Experience Level</Label>
                <div className="flex flex-wrap gap-1.5">
                  {EXP_LEVELS.map((l) => (
                    <button key={l} onClick={() => field("experienceLevel", form.experienceLevel === l ? "" : l)}
                      className={cn("rounded-full px-3 py-1 text-xs border capitalize transition-colors",
                        form.experienceLevel === l
                          ? "border-teal-600/50 bg-teal-600/15 text-teal-400"
                          : "border-slate-700 text-slate-500 hover:border-slate-600 hover:text-slate-300"
                      )}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              {/* Salary */}
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-slate-400">Salary Min (USD)</Label>
                <Input placeholder="e.g. 120000" value={form.salaryMin}
                  onChange={(e) => field("salaryMin", e.target.value)}
                  className="bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-600" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-slate-400">Salary Max (USD)</Label>
                <Input placeholder="e.g. 160000" value={form.salaryMax}
                  onChange={(e) => field("salaryMax", e.target.value)}
                  className="bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-600" />
              </div>
            </div>

            {/* Skills */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-slate-400">Required Skills <span className="text-slate-600 font-normal">(comma-separated)</span></Label>
              <Input placeholder="e.g. React, TypeScript, Node.js, AWS" value={form.skills}
                onChange={(e) => field("skills", e.target.value)}
                className="bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-600" />
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-slate-400">Job Description</Label>
              <Textarea placeholder="Describe the role, responsibilities, team, and impact…" value={form.description}
                onChange={(e) => field("description", e.target.value)} rows={5}
                className="bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-600 resize-none" />
            </div>

            {/* Requirements */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-slate-400">Requirements</Label>
              <Textarea placeholder="• 5+ years of experience&#10;• Strong knowledge of React&#10;• Experience with cloud platforms" value={form.requirements}
                onChange={(e) => field("requirements", e.target.value)} rows={4}
                className="bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-600 resize-none" />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-slate-800 sticky bottom-0 bg-[#0d1117]">
          <p className="text-xs text-slate-500">Saved as <span className="text-slate-400">Draft</span> — publish when ready</p>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => { reset(); onOpenChange(false); }} className="text-slate-400 hover:text-white">Cancel</Button>
            <Button onClick={handleSave} disabled={saving}
              className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white gap-2 min-w-[130px]">
              {saving ? <><Loader2 className="h-4 w-4 animate-spin" />Saving…</> : "Save as Draft"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
