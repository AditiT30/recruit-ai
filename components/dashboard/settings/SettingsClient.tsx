"use client";

import { useState } from "react";
import {
  Bot,
  Building2,
  MessageSquareText,
  Bell,
  UserCog,
  AlertTriangle,
  Minus,
  Plus,
  Loader2,
  Save,
  Monitor,
  Code2,
  UserCheck,
  Clock,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type AiTone = "formal" | "professional" | "friendly";
type YesNo = "yes" | "no";

type Settings = {
  id: string;
  recruiterId: string;
  companyName: string;
  aiAgentName: string;
  aiTone: AiTone;
  screeningQuestionCount: number;
  techQuestionCount: number;
  hrQuestionCount: number;
  screeningPrompt: string;
  techPrompt: string;
  hrPrompt: string;
  interviewLinkExpiryHours: number;
  allowRetake: YesNo;
  notifyOnCompletion: YesNo;
  notifyOnNewCandidate: YesNo;
  createdAt: string;
  updatedAt: string;
};

type Props = { initialSettings: Settings };

const DEFAULTS: Omit<Settings, "id" | "recruiterId" | "createdAt" | "updatedAt"> = {
  companyName: "",
  aiAgentName: "Alex",
  aiTone: "professional",
  screeningQuestionCount: 5,
  techQuestionCount: 7,
  hrQuestionCount: 6,
  screeningPrompt: "",
  techPrompt: "",
  hrPrompt: "",
  interviewLinkExpiryHours: 72,
  allowRetake: "no",
  notifyOnCompletion: "yes",
  notifyOnNewCandidate: "no",
};

const NAV_SECTIONS = [
  { id: "agent", label: "Agent Profile", icon: Bot },
  { id: "interview", label: "Interview Config", icon: UserCog },
  { id: "prompts", label: "Question Prompts", icon: MessageSquareText },
  { id: "experience", label: "Candidate Experience", icon: Clock },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "danger", label: "Danger Zone", icon: AlertTriangle },
];

const TONE_OPTIONS: { value: AiTone; label: string; description: string }[] = [
  { value: "formal", label: "Formal", description: "Precise and structured language, strictly professional" },
  { value: "professional", label: "Professional", description: "Clear and direct, professional yet approachable" },
  { value: "friendly", label: "Friendly", description: "Warm and conversational, puts candidates at ease" },
];

const EXPIRY_OPTIONS = [
  { value: 24, label: "24 hours" },
  { value: 48, label: "48 hours" },
  { value: 72, label: "72 hours" },
  { value: 168, label: "7 days" },
  { value: 0, label: "Never expires" },
];

const INTERVIEW_TYPES = [
  { key: "screening" as const, label: "Screening", icon: Monitor, color: "violet", countKey: "screeningQuestionCount" as const, promptKey: "screeningPrompt" as const },
  { key: "tech" as const, label: "Technical", icon: Code2, color: "blue", countKey: "techQuestionCount" as const, promptKey: "techPrompt" as const },
  { key: "hr" as const, label: "HR Final", icon: UserCheck, color: "teal", countKey: "hrQuestionCount" as const, promptKey: "hrPrompt" as const },
];

const PROMPT_PLACEHOLDERS: Record<string, string> = {
  screening: "e.g. Focus on culture fit and communication skills. Ask about remote work experience. Avoid asking about compensation.",
  tech: "e.g. Dive deep into system design and coding experience. Ask about specific technologies listed in the job description. Include a problem-solving question.",
  hr: "e.g. Cover compensation expectations, start date, and notice period. Confirm interest in the role and address any concerns the candidate may have.",
};

async function patchSettings(data: Partial<Settings>) {
  const res = await fetch("/api/settings", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to save");
  return res.json();
}

function SectionTitle({ icon: Icon, title, description }: { icon: React.ElementType; title: string; description: string }) {
  return (
    <div className="flex items-start gap-3 mb-6">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-800 border border-slate-700">
        <Icon className="h-4 w-4 text-slate-300" />
      </div>
      <div>
        <h2 className="text-base font-semibold text-white">{title}</h2>
        <p className="text-sm text-slate-500 mt-0.5">{description}</p>
      </div>
    </div>
  );
}

function SaveButton({ loading, onClick }: { loading: boolean; onClick: () => void }) {
  return (
    <Button
      onClick={onClick}
      disabled={loading}
      size="sm"
      className="bg-teal-600 hover:bg-teal-500 text-white h-8 gap-1.5 px-4 text-xs font-medium"
    >
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
      {loading ? "Saving…" : "Save changes"}
    </Button>
  );
}

function FieldLabel({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-1.5">
      <label className="text-sm font-medium text-slate-300">{children}</label>
      {hint && <p className="text-xs text-slate-500 mt-0.5">{hint}</p>}
    </div>
  );
}

function Toggle({ value, onChange }: { value: YesNo; onChange: (v: YesNo) => void }) {
  const on = value === "yes";
  return (
    <button
      type="button"
      onClick={() => onChange(on ? "no" : "yes")}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
        on ? "bg-teal-500" : "bg-slate-700"
      )}
    >
      <span
        className={cn(
          "pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transition-transform",
          on ? "translate-x-4" : "translate-x-0"
        )}
      />
    </button>
  );
}

function Stepper({
  value,
  min = 3,
  max = 15,
  onChange,
}: {
  value: number;
  min?: number;
  max?: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <Minus className="h-3 w-3" />
      </button>
      <span className="w-7 text-center text-sm font-semibold text-white tabular-nums">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <Plus className="h-3 w-3" />
      </button>
    </div>
  );
}

export default function SettingsClient({ initialSettings }: Props) {
  const [s, setS] = useState<Settings>(initialSettings);
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [activePromptTab, setActivePromptTab] = useState<"screening" | "tech" | "hr">("screening");
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setS((prev) => ({ ...prev, [key]: value }));
  }

  async function save(section: string, fields: Partial<Settings>) {
    setSaving((p) => ({ ...p, [section]: true }));
    try {
      const { settings } = await patchSettings(fields);
      setS((prev) => ({ ...prev, ...settings }));
      toast.success("Settings saved");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving((p) => ({ ...p, [section]: false }));
    }
  }

  async function resetToDefaults() {
    setResetting(true);
    try {
      const { settings } = await patchSettings(DEFAULTS);
      setS((prev) => ({ ...prev, ...settings }));
      toast.success("Settings reset to defaults");
      setResetDialogOpen(false);
    } catch {
      toast.error("Failed to reset settings");
    } finally {
      setResetting(false);
    }
  }

  const activePromptType = INTERVIEW_TYPES.find((t) => t.key === activePromptTab)!;
  const activePromptValue = s[activePromptType.promptKey];

  return (
    <div className="flex h-full min-h-0">
      {/* ── Sticky left nav ── */}
      <aside className="hidden lg:flex w-52 shrink-0 flex-col border-r border-slate-800 py-6 px-3 gap-1">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 px-2 mb-2">Settings</p>
        {NAV_SECTIONS.map(({ id, label, icon: Icon }) => (
          <a
            key={id}
            href={`#${id}`}
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-slate-400 hover:bg-slate-800/60 hover:text-white transition-colors"
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            {label}
          </a>
        ))}
      </aside>

      {/* ── Main content ── */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-6 py-8 flex flex-col gap-10">

          {/* ── 1. Agent Profile ── */}
          <section id="agent">
            <SectionTitle
              icon={Bot}
              title="Agent Profile"
              description="Configure your AI recruiter's identity and communication style"
            />
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <FieldLabel hint="Used in email invitations and reports">Company name</FieldLabel>
                  <Input
                    value={s.companyName}
                    onChange={(e) => update("companyName", e.target.value)}
                    placeholder="Acme Corp"
                    className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-600 focus-visible:ring-teal-500/30"
                  />
                </div>
                <div>
                  <FieldLabel hint="How the AI introduces itself to candidates">AI agent name</FieldLabel>
                  <Input
                    value={s.aiAgentName}
                    onChange={(e) => update("aiAgentName", e.target.value)}
                    placeholder="Alex"
                    className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-600 focus-visible:ring-teal-500/30"
                  />
                </div>
              </div>

              <div>
                <FieldLabel hint="Controls how the AI speaks to candidates during the interview">Conversation tone</FieldLabel>
                <div className="flex flex-col gap-2 mt-2">
                  {TONE_OPTIONS.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => update("aiTone", t.value)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all",
                        s.aiTone === t.value
                          ? "border-teal-600/60 bg-teal-600/10"
                          : "border-slate-800 bg-slate-900/50 hover:border-slate-700"
                      )}
                    >
                      <div className={cn(
                        "h-4 w-4 shrink-0 rounded-full border-2 transition-all",
                        s.aiTone === t.value ? "border-teal-500 bg-teal-500" : "border-slate-600 bg-transparent"
                      )} />
                      <div>
                        <p className={cn("text-sm font-medium", s.aiTone === t.value ? "text-white" : "text-slate-400")}>{t.label}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{t.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <SaveButton
                  loading={!!saving.agent}
                  onClick={() => save("agent", { companyName: s.companyName, aiAgentName: s.aiAgentName, aiTone: s.aiTone })}
                />
              </div>
            </div>
          </section>

          <div className="border-t border-slate-800" />

          {/* ── 2. Interview Configuration ── */}
          <section id="interview">
            <SectionTitle
              icon={UserCog}
              title="Interview Configuration"
              description="Set the number of questions for each interview type"
            />
            <div className="flex flex-col gap-3">
              {INTERVIEW_TYPES.map(({ key, label, icon: Icon, color, countKey }) => {
                const count = s[countKey];
                const estimatedMin = Math.round(count * 1.5);
                const estimatedMax = count * 2;
                return (
                  <div
                    key={key}
                    className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-4"
                  >
                    <div className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                      color === "violet" && "bg-violet-600/15 border-violet-600/30",
                      color === "blue" && "bg-blue-600/15 border-blue-600/30",
                      color === "teal" && "bg-teal-600/15 border-teal-600/30",
                    )}>
                      <Icon className={cn(
                        "h-4 w-4",
                        color === "violet" && "text-violet-400",
                        color === "blue" && "text-blue-400",
                        color === "teal" && "text-teal-400",
                      )} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white">{label} Interview</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        ~{estimatedMin}–{estimatedMax} min estimated duration
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-slate-500">Questions</span>
                      <Stepper
                        value={count}
                        onChange={(v) => update(countKey, v)}
                      />
                      <Badge
                        variant="outline"
                        className="border-slate-700 text-slate-400 text-xs tabular-nums w-12 justify-center"
                      >
                        {count} Q
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-end pt-4">
              <SaveButton
                loading={!!saving.interview}
                onClick={() => save("interview", {
                  screeningQuestionCount: s.screeningQuestionCount,
                  techQuestionCount: s.techQuestionCount,
                  hrQuestionCount: s.hrQuestionCount,
                })}
              />
            </div>
          </section>

          <div className="border-t border-slate-800" />

          {/* ── 3. Question Prompts ── */}
          <section id="prompts">
            <SectionTitle
              icon={MessageSquareText}
              title="Question Prompts"
              description="Add custom instructions to guide the AI when generating interview questions"
            />

            {/* Tab bar */}
            <div className="flex gap-1 rounded-lg border border-slate-800 bg-slate-900/50 p-1 mb-4">
              {INTERVIEW_TYPES.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActivePromptTab(key)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all",
                    activePromptTab === key
                      ? "bg-slate-700 text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-300"
                  )}
                >
                  <Icon className="h-3 w-3" />
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-3">
              <div>
                <FieldLabel hint="These instructions are appended to the AI's system prompt when generating questions for this interview type">
                  Custom instructions — {activePromptType.label} Interview
                </FieldLabel>
                <Textarea
                  value={activePromptValue}
                  onChange={(e) => update(activePromptType.promptKey, e.target.value)}
                  placeholder={PROMPT_PLACEHOLDERS[activePromptTab]}
                  rows={5}
                  className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-600 focus-visible:ring-teal-500/30 resize-none text-sm leading-relaxed"
                />
                <div className="flex items-center justify-between mt-1.5">
                  <p className="text-xs text-slate-600">
                    Leave blank to use the default AI behavior for this interview type
                  </p>
                  <span className="text-xs text-slate-600 tabular-nums">
                    {activePromptValue.length} / 1000
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/40 px-4 py-3">
                <p className="text-xs font-semibold text-slate-400 mb-2">How prompts work</p>
                <ul className="flex flex-col gap-1">
                  {[
                    "The AI generates questions using job role, company, and topics as the base",
                    "Your custom instructions are appended to refine the AI's behavior",
                    "You can specify topics to focus on, areas to avoid, or style preferences",
                    "Question count is controlled separately in Interview Configuration above",
                  ].map((tip) => (
                    <li key={tip} className="flex items-start gap-2 text-xs text-slate-500">
                      <span className="text-teal-500 mt-0.5 shrink-0">·</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <SaveButton
                loading={!!saving.prompts}
                onClick={() => save("prompts", {
                  screeningPrompt: s.screeningPrompt,
                  techPrompt: s.techPrompt,
                  hrPrompt: s.hrPrompt,
                })}
              />
            </div>
          </section>

          <div className="border-t border-slate-800" />

          {/* ── 4. Candidate Experience ── */}
          <section id="experience">
            <SectionTitle
              icon={Clock}
              title="Candidate Experience"
              description="Control how candidates interact with the interview process"
            />
            <div className="flex flex-col gap-5">
              <div>
                <FieldLabel hint="After this period the invite link will no longer work">Interview link expiry</FieldLabel>
                <div className="flex flex-wrap gap-2 mt-2">
                  {EXPIRY_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => update("interviewLinkExpiryHours", opt.value)}
                      className={cn(
                        "rounded-lg border px-3 py-1.5 text-sm transition-all",
                        s.interviewLinkExpiryHours === opt.value
                          ? "border-teal-600/60 bg-teal-600/10 text-teal-300"
                          : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-white"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3.5">
                <div>
                  <p className="text-sm font-medium text-white">Allow candidates to retake</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    If enabled, candidates can take the interview again using the same link
                  </p>
                </div>
                <Toggle value={s.allowRetake} onChange={(v) => update("allowRetake", v)} />
              </div>

              <div className="flex justify-end pt-1">
                <SaveButton
                  loading={!!saving.experience}
                  onClick={() => save("experience", {
                    interviewLinkExpiryHours: s.interviewLinkExpiryHours,
                    allowRetake: s.allowRetake,
                  })}
                />
              </div>
            </div>
          </section>

          <div className="border-t border-slate-800" />

          {/* ── 5. Notifications ── */}
          <section id="notifications">
            <SectionTitle
              icon={Bell}
              title="Notifications"
              description="Choose when you want to receive email alerts"
            />
            <div className="flex flex-col gap-3">
              {[
                {
                  key: "notifyOnCompletion" as const,
                  label: "Candidate completes interview",
                  description: "Get notified when a candidate finishes their AI screening session",
                },
                {
                  key: "notifyOnNewCandidate" as const,
                  label: "New candidate added",
                  description: "Get notified when a new candidate is added to any of your jobs",
                },
              ].map(({ key, label, description }) => (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3.5"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{description}</p>
                  </div>
                  <Toggle value={s[key]} onChange={(v) => update(key, v)} />
                </div>
              ))}
            </div>
            <div className="flex justify-end pt-4">
              <SaveButton
                loading={!!saving.notifications}
                onClick={() => save("notifications", {
                  notifyOnCompletion: s.notifyOnCompletion,
                  notifyOnNewCandidate: s.notifyOnNewCandidate,
                })}
              />
            </div>
          </section>

          <div className="border-t border-slate-800" />

          {/* ── 6. Danger Zone ── */}
          <section id="danger" className="pb-8">
            <SectionTitle
              icon={AlertTriangle}
              title="Danger Zone"
              description="Irreversible actions — proceed with caution"
            />
            <div className="rounded-xl border border-rose-900/40 bg-rose-950/20 px-5 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-white">Reset all settings to defaults</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Resets agent name, tones, question counts, prompts, and all other preferences
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setResetDialogOpen(true)}
                className="border-rose-800/60 bg-rose-950/40 text-rose-400 hover:bg-rose-900/40 hover:text-rose-300 hover:border-rose-700 shrink-0 h-8 gap-1.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset to defaults
              </Button>
            </div>
          </section>
        </div>
      </div>

      {/* ── Reset confirmation dialog ── */}
      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent className="bg-[#0d1117] border-slate-800 text-white max-w-sm">
          <DialogHeader>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-600/15 border border-rose-600/30 mb-2">
              <AlertTriangle className="h-5 w-5 text-rose-400" />
            </div>
            <DialogTitle className="text-white">Reset all settings?</DialogTitle>
            <DialogDescription className="text-slate-500">
              This will restore all settings to their original defaults. Your saved prompts, agent name, question counts, and preferences will be overwritten.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setResetDialogOpen(false)}
              className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={resetToDefaults}
              disabled={resetting}
              className="bg-rose-600 hover:bg-rose-500 text-white gap-1.5"
            >
              {resetting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RotateCcw className="h-3.5 w-3.5" />}
              {resetting ? "Resetting…" : "Yes, reset"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
