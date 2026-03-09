"use client";

import { useState } from "react";
import {
  Briefcase, Plus, Search, MapPin, Clock, ChevronDown,
  Trash2, Users2, MoreHorizontal, LayoutGrid, List,
  DollarSign, Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import AddJobDialog from "./AddJobDialog";
import MatchCandidatesSheet from "./MatchCandidatesSheet";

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

const STATUS_CONFIG: Record<string, { label: string; class: string; dot: string }> = {
  draft:   { label: "Draft",   class: "border-slate-700 bg-slate-800/60 text-slate-400",       dot: "bg-slate-500" },
  active:  { label: "Active",  class: "border-teal-600/30 bg-teal-600/10 text-teal-400",       dot: "bg-teal-400" },
  expired: { label: "Expired", class: "border-amber-600/30 bg-amber-600/10 text-amber-400",    dot: "bg-amber-400" },
  closed:  { label: "Closed",  class: "border-red-600/30 bg-red-600/10 text-red-400",          dot: "bg-red-400" },
};

const STATUS_OPTIONS = ["draft", "active", "expired", "closed"] as const;

const EXP_LABELS: Record<string, string> = { entry: "Entry", mid: "Mid", senior: "Senior", lead: "Lead", executive: "Executive" };

function parseSkills(raw: string | null): string[] {
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return raw.split(",").map((s) => s.trim()).filter(Boolean); }
}

function formatSalary(min: string | null, max: string | null) {
  if (!min && !max) return null;
  const fmt = (v: string) => `$${(parseInt(v) / 1000).toFixed(0)}k`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  return min ? `From ${fmt(min)}` : `Up to ${fmt(max!)}`;
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const d = Math.floor(diff / 86400000);
  if (d === 0) return "Today";
  if (d === 1) return "Yesterday";
  if (d < 30) return `${d}d ago`;
  return `${Math.floor(d / 30)}mo ago`;
}

// ── Job Card (grid) ──────────────────────────────────────────
function JobCard({
  job,
  onStatusChange,
  onDelete,
  onFindCandidates,
}: {
  job: Job;
  onStatusChange: (id: string, status: string) => void;
  onDelete: (id: string) => void;
  onFindCandidates: (job: Job) => void;
}) {
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const skills = parseSkills(job.skills);
  const salary = formatSalary(job.salaryMin, job.salaryMax);
  const cfg = STATUS_CONFIG[job.status] ?? STATUS_CONFIG.draft;

  async function changeStatus(newStatus: string) {
    if (newStatus === job.status) return;
    setUpdatingStatus(true);
    const res = await fetch(`/api/jobs/${job.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) onStatusChange(job.id, newStatus);
    setUpdatingStatus(false);
  }

  async function handleDelete() {
    setDeleting(true);
    await fetch(`/api/jobs/${job.id}`, { method: "DELETE" });
    onDelete(job.id);
  }

  return (
    <div className="group relative flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900/50 p-5 hover:border-slate-700 transition-all">
      {/* Top */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-600/10 border border-teal-600/20">
              <Briefcase className="h-3.5 w-3.5 text-teal-400" />
            </div>
            <h3 className="text-sm font-semibold text-white truncate">{job.title}</h3>
          </div>
          <div className="flex items-center gap-2 flex-wrap pl-10">
            {job.department && (
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <Building2 className="h-3 w-3" />{job.department}
              </span>
            )}
            {job.location && (
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3 w-3" />{job.location}
              </span>
            )}
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-500 hover:text-white shrink-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem className="text-red-400 focus:text-red-400 focus:bg-red-400/10 gap-2" onSelect={handleDelete} disabled={deleting}>
              <Trash2 className="h-3.5 w-3.5" />{deleting ? "Deleting…" : "Delete Job"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Badges row */}
      <div className="flex flex-wrap gap-1.5">
        {job.jobType && (
          <Badge variant="outline" className="border-slate-700 text-slate-400 text-[10px] capitalize">{job.jobType}</Badge>
        )}
        {job.experienceLevel && (
          <Badge variant="outline" className="border-slate-700 text-slate-400 text-[10px]">{EXP_LABELS[job.experienceLevel] ?? job.experienceLevel}</Badge>
        )}
        {salary && (
          <Badge variant="outline" className="border-slate-700 text-slate-400 text-[10px] gap-1">
            <DollarSign className="h-2.5 w-2.5" />{salary}
          </Badge>
        )}
      </div>

      {/* Skills */}
      {skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {skills.slice(0, 5).map((s) => (
            <span key={s} className="rounded-full border border-slate-700 bg-slate-800/60 px-2 py-0.5 text-[10px] text-slate-400">{s}</span>
          ))}
          {skills.length > 5 && (
            <span className="rounded-full border border-slate-700 bg-slate-800/60 px-2 py-0.5 text-[10px] text-slate-500">+{skills.length - 5}</span>
          )}
        </div>
      )}

      {/* Description preview */}
      {job.description && (
        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{job.description}</p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 gap-2">
        {/* Status dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button disabled={updatingStatus} className={cn("flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium transition-colors hover:opacity-80", cfg.class)}>
              <span className={cn("h-1.5 w-1.5 rounded-full", cfg.dot)} />
              {cfg.label}
              <ChevronDown className="h-3 w-3 opacity-60" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-36">
            {STATUS_OPTIONS.map((s) => (
              <DropdownMenuItem key={s} onSelect={() => changeStatus(s)}
                className={cn("text-xs capitalize gap-2", job.status === s && "opacity-50 cursor-default")}>
                <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_CONFIG[s].dot)} />
                {STATUS_CONFIG[s].label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-[10px] text-slate-600">
            <Clock className="h-3 w-3" />{timeAgo(job.createdAt)}
          </span>
          <Button
            size="sm"
            onClick={() => onFindCandidates(job)}
            className="h-7 px-2.5 text-[10px] bg-teal-600/10 hover:bg-teal-600/20 text-teal-400 border border-teal-600/20 gap-1"
            variant="outline"
          >
            <Users2 className="h-3 w-3" />Find Candidates
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Job Row (list) ───────────────────────────────────────────
function JobRow({
  job,
  onStatusChange,
  onDelete,
  onFindCandidates,
}: {
  job: Job;
  onStatusChange: (id: string, status: string) => void;
  onDelete: (id: string) => void;
  onFindCandidates: (job: Job) => void;
}) {
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const cfg = STATUS_CONFIG[job.status] ?? STATUS_CONFIG.draft;
  const salary = formatSalary(job.salaryMin, job.salaryMax);
  const skills = parseSkills(job.skills);

  async function changeStatus(newStatus: string) {
    if (newStatus === job.status) return;
    setUpdatingStatus(true);
    const res = await fetch(`/api/jobs/${job.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) onStatusChange(job.id, newStatus);
    setUpdatingStatus(false);
  }

  async function handleDelete() {
    setDeleting(true);
    await fetch(`/api/jobs/${job.id}`, { method: "DELETE" });
    onDelete(job.id);
  }

  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 hover:border-slate-700 transition-colors">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-600/10 border border-teal-600/20">
        <Briefcase className="h-3.5 w-3.5 text-teal-400" />
      </div>

      {/* Title + dept */}
      <div className="w-52 shrink-0 min-w-0">
        <p className="text-sm font-medium text-white truncate">{job.title}</p>
        {job.department && <p className="text-xs text-slate-500 truncate">{job.department}</p>}
      </div>

      {/* Location */}
      <div className="hidden md:flex flex-1 items-center gap-1 text-xs text-slate-500 min-w-0">
        {job.location ? <><MapPin className="h-3 w-3 shrink-0" /><span className="truncate">{job.location}</span></> : <span className="text-slate-700">—</span>}
      </div>

      {/* Salary */}
      <div className="hidden lg:block w-28 shrink-0 text-xs text-slate-500">{salary ?? "—"}</div>

      {/* Skills */}
      <div className="hidden xl:flex items-center gap-1 w-40 shrink-0">
        {skills.slice(0, 2).map((s) => (
          <span key={s} className="rounded-full border border-slate-700 bg-slate-800/60 px-2 py-0.5 text-[10px] text-slate-400 truncate max-w-[72px]">{s}</span>
        ))}
        {skills.length > 2 && <span className="text-[10px] text-slate-600">+{skills.length - 2}</span>}
      </div>

      {/* Status */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button disabled={updatingStatus} className={cn("flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium shrink-0 hover:opacity-80", cfg.class)}>
            <span className={cn("h-1.5 w-1.5 rounded-full", cfg.dot)} />
            {cfg.label}
            <ChevronDown className="h-3 w-3 opacity-60" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-36">
          {STATUS_OPTIONS.map((s) => (
            <DropdownMenuItem key={s} onSelect={() => changeStatus(s)}
              className={cn("text-xs capitalize gap-2", job.status === s && "opacity-50 cursor-default")}>
              <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_CONFIG[s].dot)} />
              {STATUS_CONFIG[s].label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Find candidates */}
      <Button size="sm" onClick={() => onFindCandidates(job)} variant="outline"
        className="h-7 px-2.5 text-[10px] bg-teal-600/10 hover:bg-teal-600/20 text-teal-400 border-teal-600/20 gap-1 shrink-0">
        <Users2 className="h-3 w-3" />Match
      </Button>

      {/* Actions */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-500 hover:text-white shrink-0">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-red-400 focus:text-red-400 focus:bg-red-400/10 gap-2" onSelect={handleDelete} disabled={deleting}>
            <Trash2 className="h-3.5 w-3.5" />{deleting ? "Deleting…" : "Delete"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

// ── Main ─────────────────────────────────────────────────────
export default function JobsClient({ initialJobs }: { initialJobs: Job[] }) {
  const [jobs, setJobs] = useState(initialJobs);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [matchJob, setMatchJob] = useState<Job | null>(null);

  const filtered = jobs.filter(
    (j) =>
      j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.department?.toLowerCase().includes(search.toLowerCase()) ||
      j.location?.toLowerCase().includes(search.toLowerCase())
  );

  // Stats
  const stats = {
    total: jobs.length,
    active: jobs.filter((j) => j.status === "active").length,
    draft: jobs.filter((j) => j.status === "draft").length,
  };

  function onAdded(job: Job) { setJobs((p) => [job, ...p]); setDialogOpen(false); }
  function onDeleted(id: string) { setJobs((p) => p.filter((j) => j.id !== id)); }
  function onStatusChange(id: string, status: string) {
    setJobs((p) => p.map((j) => j.id === id ? { ...j, status, updatedAt: new Date().toISOString() } : j));
  }

  return (
    <div className="p-6 flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Jobs</h1>
          <div className="flex items-center gap-3 mt-0.5">
            <span className="text-sm text-slate-500">{stats.total} posting{stats.total !== 1 ? "s" : ""}</span>
            {stats.active > 0 && <span className="text-xs text-teal-400">● {stats.active} active</span>}
            {stats.draft > 0 && <span className="text-xs text-slate-500">◌ {stats.draft} draft</span>}
          </div>
        </div>
        <Button onClick={() => setDialogOpen(true)}
          className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white gap-2 shrink-0">
          <Plus className="h-4 w-4" />New Job
        </Button>
      </div>

      {/* Search + toggle */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <Input placeholder="Search by title, department, location…" value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-slate-900/60 border-slate-800 text-white placeholder:text-slate-600 focus-visible:border-slate-600" />
        </div>
        {search && <p className="text-xs text-slate-500 shrink-0">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</p>}
        <div className="ml-auto flex rounded-lg border border-slate-800 overflow-hidden">
          {[{ mode: "grid", Icon: LayoutGrid }, { mode: "list", Icon: List }].map(({ mode, Icon }) => (
            <button key={mode} onClick={() => setViewMode(mode as "grid" | "list")}
              className={cn("p-2 transition-colors", viewMode === mode ? "bg-slate-800 text-white" : "text-slate-500 hover:text-slate-300")}>
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-slate-800 bg-slate-900">
            {search ? <Search className="h-6 w-6 text-slate-600" /> : <Briefcase className="h-6 w-6 text-slate-600" />}
          </div>
          <div>
            <p className="font-medium text-white">{search ? "No jobs found" : "No job postings yet"}</p>
            <p className="text-sm text-slate-500 mt-1">
              {search ? `No results for "${search}"` : "Create your first job posting to start screening candidates"}
            </p>
          </div>
          {!search && (
            <Button onClick={() => setDialogOpen(true)} variant="outline" className="border-slate-700 text-slate-300 hover:text-white gap-2 mt-2">
              <Plus className="h-4 w-4" />New Job Posting
            </Button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((j) => (
            <JobCard key={j.id} job={j} onStatusChange={onStatusChange} onDelete={onDeleted} onFindCandidates={setMatchJob} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-4 px-4 py-1.5 text-[10px] uppercase tracking-wider text-slate-600">
            <div className="w-8 shrink-0" />
            <div className="w-52 shrink-0">Title</div>
            <div className="flex-1 hidden md:block">Location</div>
            <div className="w-28 shrink-0 hidden lg:block">Salary</div>
            <div className="w-40 shrink-0 hidden xl:block">Skills</div>
            <div className="w-20 shrink-0">Status</div>
            <div className="w-16 shrink-0" />
            <div className="w-7 shrink-0" />
          </div>
          {filtered.map((j) => (
            <JobRow key={j.id} job={j} onStatusChange={onStatusChange} onDelete={onDeleted} onFindCandidates={setMatchJob} />
          ))}
        </div>
      )}

      <AddJobDialog open={dialogOpen} onOpenChange={setDialogOpen} onSuccess={onAdded} />

      <MatchCandidatesSheet
        jobId={matchJob?.id ?? null}
        jobTitle={matchJob?.title ?? ""}
        open={!!matchJob}
        onOpenChange={(v) => { if (!v) setMatchJob(null); }}
      />
    </div>
  );
}
