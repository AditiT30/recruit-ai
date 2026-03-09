"use client";

import { useState } from "react";
import {
  UserPlus,
  Search,
  LayoutGrid,
  List,
  Users,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Trash2,
  MoreHorizontal,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import AddCandidateDialog from "./AddCandidateDialog";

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

const STATUS_STYLES: Record<string, string> = {
  queued: "border-slate-700 bg-slate-800/60 text-slate-400",
  calling: "border-blue-600/30 bg-blue-600/10 text-blue-400",
  screened: "border-teal-600/30 bg-teal-600/10 text-teal-400",
  scheduled: "border-purple-600/30 bg-purple-600/10 text-purple-400",
  rejected: "border-red-600/30 bg-red-600/10 text-red-400",
};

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
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx];
}

function parseSkills(raw: string | null): string[] {
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return raw.split(",").map((s) => s.trim()).filter(Boolean); }
}

// ── Grid Card ──────────────────────────────────────────────
function CandidateCard({ candidate, onDelete }: { candidate: Candidate; onDelete: (id: string) => void }) {
  const [deleting, setDeleting] = useState(false);
  const skills = parseSkills(candidate.skills);
  const avatarColor = getAvatarColor(candidate.name);

  async function handleDelete() {
    setDeleting(true);
    await fetch(`/api/candidates/${candidate.id}`, { method: "DELETE" });
    onDelete(candidate.id);
  }

  return (
    <div className="relative flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4 hover:border-slate-700 transition-colors">
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br text-sm font-bold", avatarColor)}>
            {getInitials(candidate.name)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{candidate.name}</p>
            {candidate.currentRole && (
              <p className="text-xs text-slate-400 truncate">{candidate.currentRole}</p>
            )}
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-500 hover:text-white shrink-0 -mr-1">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem
              className="text-red-400 focus:text-red-400 focus:bg-red-400/10 gap-2"
              onSelect={handleDelete}
              disabled={deleting}
            >
              <Trash2 className="h-3.5 w-3.5" />
              {deleting ? "Deleting…" : "Delete"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Contact info */}
      <div className="flex flex-col gap-1.5">
        {candidate.email && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Mail className="h-3 w-3 shrink-0" />
            <span className="truncate">{candidate.email}</span>
          </div>
        )}
        {candidate.phone && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Phone className="h-3 w-3 shrink-0" />
            <span>{candidate.phone}</span>
          </div>
        )}
        {candidate.location && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{candidate.location}</span>
          </div>
        )}
        {candidate.experience && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Clock className="h-3 w-3 shrink-0" />
            <span>{candidate.experience}</span>
          </div>
        )}
      </div>

      {/* Skills */}
      {skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {skills.slice(0, 4).map((s) => (
            <span key={s} className="rounded-full border border-slate-700 bg-slate-800/60 px-2 py-0.5 text-[10px] text-slate-400">
              {s}
            </span>
          ))}
          {skills.length > 4 && (
            <span className="rounded-full border border-slate-700 bg-slate-800/60 px-2 py-0.5 text-[10px] text-slate-500">
              +{skills.length - 4}
            </span>
          )}
        </div>
      )}

      {/* Status */}
      <div className="flex items-center justify-between pt-1 border-t border-slate-800/60">
        <Badge variant="outline" className={cn("text-[10px] h-5 px-2 capitalize", STATUS_STYLES[candidate.status] || STATUS_STYLES.queued)}>
          {candidate.status}
        </Badge>
      </div>
    </div>
  );
}

// ── List Row ────────────────────────────────────────────────
function CandidateRow({ candidate, onDelete }: { candidate: Candidate; onDelete: (id: string) => void }) {
  const [deleting, setDeleting] = useState(false);
  const skills = parseSkills(candidate.skills);
  const avatarColor = getAvatarColor(candidate.name);

  async function handleDelete() {
    setDeleting(true);
    await fetch(`/api/candidates/${candidate.id}`, { method: "DELETE" });
    onDelete(candidate.id);
  }

  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 hover:border-slate-700 transition-colors">
      {/* Avatar */}
      <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-gradient-to-br text-xs font-bold", avatarColor)}>
        {getInitials(candidate.name)}
      </div>

      {/* Name + role */}
      <div className="w-44 shrink-0 min-w-0">
        <p className="text-sm font-medium text-white truncate">{candidate.name}</p>
        {candidate.currentRole && <p className="text-xs text-slate-500 truncate">{candidate.currentRole}</p>}
      </div>

      {/* Email */}
      <div className="flex-1 min-w-0 hidden sm:flex items-center gap-1.5 text-xs text-slate-500">
        {candidate.email ? (<><Mail className="h-3 w-3 shrink-0" /><span className="truncate">{candidate.email}</span></>) : <span className="text-slate-700">—</span>}
      </div>

      {/* Location */}
      <div className="w-32 shrink-0 hidden lg:flex items-center gap-1.5 text-xs text-slate-500">
        {candidate.location ? (<><MapPin className="h-3 w-3 shrink-0" /><span className="truncate">{candidate.location}</span></>) : <span className="text-slate-700">—</span>}
      </div>

      {/* Skills */}
      <div className="hidden xl:flex items-center gap-1.5 w-44 shrink-0">
        {skills.slice(0, 2).map((s) => (
          <span key={s} className="rounded-full border border-slate-700 bg-slate-800/60 px-2 py-0.5 text-[10px] text-slate-400 truncate max-w-[80px]">
            {s}
          </span>
        ))}
        {skills.length > 2 && <span className="text-[10px] text-slate-600">+{skills.length - 2}</span>}
      </div>

      {/* Status */}
      <Badge variant="outline" className={cn("text-[10px] h-5 px-2 capitalize shrink-0", STATUS_STYLES[candidate.status] || STATUS_STYLES.queued)}>
        {candidate.status}
      </Badge>

      {/* Actions */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-500 hover:text-white shrink-0">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem
            className="text-red-400 focus:text-red-400 focus:bg-red-400/10 gap-2"
            onSelect={handleDelete}
            disabled={deleting}
          >
            <Trash2 className="h-3.5 w-3.5" />
            {deleting ? "Deleting…" : "Delete"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

// ── Main Client ─────────────────────────────────────────────
export default function CandidatesClient({ initialCandidates }: { initialCandidates: Candidate[] }) {
  const [candidates, setCandidates] = useState(initialCandidates);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [dialogOpen, setDialogOpen] = useState(false);

  const filtered = candidates.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase()) ||
      c.currentRole?.toLowerCase().includes(search.toLowerCase()) ||
      c.location?.toLowerCase().includes(search.toLowerCase())
  );

  function onAdded(candidate: Candidate) {
    setCandidates((prev) => [candidate, ...prev]);
    setDialogOpen(false);
  }

  function onDeleted(id: string) {
    setCandidates((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <div className="p-6 flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Candidates</h1>
          <p className="text-sm text-slate-500">
            {candidates.length} candidate{candidates.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button
          onClick={() => setDialogOpen(true)}
          className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white gap-2 shrink-0"
        >
          <UserPlus className="h-4 w-4" />
          Add Candidate
        </Button>
      </div>

      {/* Search + view toggle */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <Input
            placeholder="Search by name, email, or role…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-slate-900/60 border-slate-800 text-white placeholder:text-slate-600 focus-visible:border-slate-600"
          />
        </div>

        {search && (
          <p className="text-xs text-slate-500 shrink-0">
            {filtered.length} result{filtered.length !== 1 ? "s" : ""}
          </p>
        )}

        <div className="ml-auto flex rounded-lg border border-slate-800 overflow-hidden">
          <button
            onClick={() => setViewMode("grid")}
            title="Grid view"
            className={cn(
              "p-2 transition-colors",
              viewMode === "grid" ? "bg-slate-800 text-white" : "text-slate-500 hover:text-slate-300"
            )}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            title="List view"
            className={cn(
              "p-2 transition-colors",
              viewMode === "list" ? "bg-slate-800 text-white" : "text-slate-500 hover:text-slate-300"
            )}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-slate-800 bg-slate-900">
            {search ? (
              <Search className="h-6 w-6 text-slate-600" />
            ) : (
              <Users className="h-6 w-6 text-slate-600" />
            )}
          </div>
          <div>
            <p className="font-medium text-white">
              {search ? "No candidates found" : "No candidates yet"}
            </p>
            <p className="text-sm text-slate-500 mt-1">
              {search
                ? `No results for "${search}"`
                : "Add your first candidate to get started"}
            </p>
          </div>
          {!search && (
            <Button
              onClick={() => setDialogOpen(true)}
              variant="outline"
              className="border-slate-700 text-slate-300 hover:text-white gap-2 mt-2"
            >
              <UserPlus className="h-4 w-4" />
              Add Candidate
            </Button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c) => (
            <CandidateCard key={c.id} candidate={c} onDelete={onDeleted} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {/* List header */}
          <div className="flex items-center gap-4 px-4 py-2 text-[10px] uppercase tracking-wider text-slate-600">
            <div className="w-9 shrink-0" />
            <div className="w-44 shrink-0">Name</div>
            <div className="flex-1 hidden sm:block">Email</div>
            <div className="w-32 shrink-0 hidden lg:block">Location</div>
            <div className="w-44 shrink-0 hidden xl:block">Skills</div>
            <div className="w-20 shrink-0">Status</div>
            <div className="w-7 shrink-0" />
          </div>
          {filtered.map((c) => (
            <CandidateRow key={c.id} candidate={c} onDelete={onDeleted} />
          ))}
        </div>
      )}

      <AddCandidateDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={onAdded}
      />
    </div>
  );
}
