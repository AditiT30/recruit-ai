"use client";

import { useState, useRef, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Upload,
  FileText,
  Sparkles,
  Loader2,
  X,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ExtractedData = {
  name?: string;
  email?: string;
  phone?: string;
  currentRole?: string;
  location?: string;
  experience?: string;
  skills?: string[];
  notes?: string;
};

type Candidate = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  currentRole: string | null;
  location: string | null;
  experience: string | null;
  skills: string | null;
  notes: string | null;
  status: string;
  createdAt: string;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (candidate: Candidate) => void;
};

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  currentRole: "",
  location: "",
  experience: "",
  skills: "",
  notes: "",
};

export default function AddCandidateDialog({ open, onOpenChange, onSuccess }: Props) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState("");
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  function reset() {
    setForm(EMPTY_FORM);
    setFile(null);
    setExtractError("");
    setNameError("");
    setExtracting(false);
    setSaving(false);
  }

  function handleClose() {
    reset();
    onOpenChange(false);
  }

  function handleField(field: keyof typeof EMPTY_FORM, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === "name") setNameError("");
  }

  function applyExtracted(data: ExtractedData) {
    setForm({
      name: data.name || "",
      email: data.email || "",
      phone: data.phone || "",
      currentRole: data.currentRole || "",
      location: data.location || "",
      experience: data.experience || "",
      skills: Array.isArray(data.skills) ? data.skills.join(", ") : (data.skills || ""),
      notes: data.notes || "",
    });
  }

  function pickFile(picked: File) {
    setFile(picked);
    setExtractError("");
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) pickFile(dropped);
  }, []);

  async function handleExtract() {
    if (!file) return;
    setExtracting(true);
    setExtractError("");

    const fd = new FormData();
    fd.append("file", file);

    try {
      const res = await fetch("/api/candidates/extract", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Extraction failed");
      applyExtracted(data);
    } catch (err: unknown) {
      setExtractError(err instanceof Error ? err.message : "Extraction failed. Fill in manually.");
    } finally {
      setExtracting(false);
    }
  }

  async function handleSave() {
    if (!form.name.trim()) {
      setNameError("Name is required");
      return;
    }

    setSaving(true);
    try {
      const skillsArray = form.skills
        ? form.skills.split(",").map((s) => s.trim()).filter(Boolean)
        : [];

      const res = await fetch("/api/candidates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, skills: skillsArray }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");

      onSuccess(data);
      reset();
    } catch (err: unknown) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[#0d1117] border-slate-800 text-white p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-slate-800 sticky top-0 bg-[#0d1117] z-10">
          <DialogTitle className="text-base font-semibold">Add Candidate</DialogTitle>
        </DialogHeader>

        <div className="px-6 py-5 flex flex-col gap-6">
          {/* ── Resume Upload ── */}
          <div className="flex flex-col gap-3">
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              Upload Resume (optional)
            </p>

            {/* Dropzone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              onClick={() => !file && fileInputRef.current?.click()}
              className={cn(
                "relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 transition-all cursor-pointer",
                isDragging
                  ? "border-teal-500/60 bg-teal-500/5"
                  : file
                    ? "border-slate-700 bg-slate-900/40 cursor-default"
                    : "border-slate-700 bg-slate-900/20 hover:border-slate-600 hover:bg-slate-900/40"
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && pickFile(e.target.files[0])}
              />

              {file ? (
                <div className="flex items-center gap-3 w-full">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-600/15 border border-teal-600/20">
                    <FileText className="h-5 w-5 text-teal-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{file.name}</p>
                    <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(0)} KB</p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-slate-500 hover:text-white shrink-0"
                    onClick={(e) => { e.stopPropagation(); setFile(null); setExtractError(""); }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ) : (
                <>
                  <Upload className="h-7 w-7 text-slate-600" />
                  <div className="text-center">
                    <p className="text-sm text-slate-400">Drop resume here or <span className="text-teal-400">browse</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">PDF, DOC, DOCX, TXT</p>
                  </div>
                </>
              )}
            </div>

            {/* Parse button */}
            {file && (
              <div className="flex flex-col gap-2">
                <Button
                  type="button"
                  onClick={handleExtract}
                  disabled={extracting}
                  className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white gap-2"
                >
                  {extracting ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Parsing resume with AI…</>
                  ) : (
                    <><Sparkles className="h-4 w-4" /> Parse with AI — Auto-fill form</>
                  )}
                </Button>

                {extractError && (
                  <div className="flex items-start gap-2 rounded-lg border border-amber-600/25 bg-amber-600/10 px-3 py-2 text-xs text-amber-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    {extractError}
                  </div>
                )}
              </div>
            )}
          </div>

          <Separator className="bg-slate-800" />

          {/* ── Form ── */}
          <div className="flex flex-col gap-4">
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              Candidate Information
            </p>

            <div className="grid grid-cols-2 gap-4">
              {/* Name */}
              <div className="col-span-2 flex flex-col gap-1.5">
                <Label className="text-xs text-slate-400">
                  Full Name <span className="text-red-400">*</span>
                </Label>
                <Input
                  placeholder="e.g. Jane Smith"
                  value={form.name}
                  onChange={(e) => handleField("name", e.target.value)}
                  className={cn(
                    "bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-600",
                    nameError && "border-red-500/60"
                  )}
                />
                {nameError && <p className="text-xs text-red-400">{nameError}</p>}
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-slate-400">Email</Label>
                <Input
                  type="email"
                  placeholder="jane@example.com"
                  value={form.email}
                  onChange={(e) => handleField("email", e.target.value)}
                  className="bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-600"
                />
              </div>

              {/* Phone */}
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-slate-400">Phone</Label>
                <Input
                  placeholder="+1 234 567 8900"
                  value={form.phone}
                  onChange={(e) => handleField("phone", e.target.value)}
                  className="bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-600"
                />
              </div>

              {/* Current Role */}
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-slate-400">Current Role</Label>
                <Input
                  placeholder="e.g. Senior Frontend Engineer"
                  value={form.currentRole}
                  onChange={(e) => handleField("currentRole", e.target.value)}
                  className="bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-600"
                />
              </div>

              {/* Location */}
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-slate-400">Location</Label>
                <Input
                  placeholder="e.g. San Francisco, CA"
                  value={form.location}
                  onChange={(e) => handleField("location", e.target.value)}
                  className="bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-600"
                />
              </div>

              {/* Experience */}
              <div className="col-span-2 flex flex-col gap-1.5">
                <Label className="text-xs text-slate-400">Years of Experience</Label>
                <Input
                  placeholder="e.g. 5 years"
                  value={form.experience}
                  onChange={(e) => handleField("experience", e.target.value)}
                  className="bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-600"
                />
              </div>

              {/* Skills */}
              <div className="col-span-2 flex flex-col gap-1.5">
                <Label className="text-xs text-slate-400">
                  Skills <span className="text-slate-600 font-normal">(comma-separated)</span>
                </Label>
                <Input
                  placeholder="e.g. React, TypeScript, Node.js, GraphQL"
                  value={form.skills}
                  onChange={(e) => handleField("skills", e.target.value)}
                  className="bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-600"
                />
              </div>

              {/* Notes */}
              <div className="col-span-2 flex flex-col gap-1.5">
                <Label className="text-xs text-slate-400">Notes</Label>
                <Textarea
                  placeholder="Brief summary or notes about the candidate…"
                  value={form.notes}
                  onChange={(e) => handleField("notes", e.target.value)}
                  rows={3}
                  className="bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-600 resize-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-800 sticky bottom-0 bg-[#0d1117]">
          <Button
            type="button"
            variant="ghost"
            onClick={handleClose}
            className="text-slate-400 hover:text-white"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white gap-2 min-w-[130px]"
          >
            {saving ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</>
            ) : (
              "Save Candidate"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
