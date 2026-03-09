import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, Check } from "lucide-react";

const CHECKLIST = [
  {
    title: "Instant outreach after import",
    desc: "Calls go out within minutes of importing — no delays, no manual triggers.",
  },
  {
    title: "Consistent, structured questions",
    desc: "Every candidate gets the same fair evaluation with role-specific question sets.",
  },
  {
    title: "Smart qualification criteria",
    desc: "Set your own pass/fail rules — AI filters based on your exact requirements.",
  },
  {
    title: "Instant recruiter notifications",
    desc: "Get Slack or email alerts the moment a top candidate finishes their screen.",
  },
];

const CANDIDATES = [
  { name: "Sarah Johnson", role: "Frontend Engineer", phone: "+1 (415) 555-0192", status: "Queued" },
  { name: "Marcus Chen", role: "Backend Engineer", phone: "+1 (628) 555-0137", status: "Calling..." },
  { name: "Priya Sharma", role: "Product Designer", phone: "+1 (510) 555-0284", status: "Screened ✓" },
  { name: "Alex Rivera", role: "DevOps Engineer", phone: "+1 (209) 555-0311", status: "Scheduled ✓" },
];

function statusClasses(status: string) {
  if (status === "Calling...")
    return "bg-teal-950 text-teal-400 border border-teal-900";
  if (status.includes("✓"))
    return "bg-green-950 text-green-400 border border-green-900";
  return "bg-slate-800 text-slate-400 border border-slate-700";
}

export default function WorkflowDetail() {
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left — copy */}
          <div>
            <Badge className="mb-5 bg-slate-800 text-slate-300 border-slate-700 text-xs">
              End-to-end automation
            </Badge>
            <h2 className="text-4xl font-bold mb-6 leading-tight">
              Your recruiter works 24/7 — without burning out
            </h2>
            <p className="text-slate-400 text-lg mb-8 leading-relaxed">
              No more calendar ping-pong. No more identical phone screens. Our AI handles the
              repetitive work so your team focuses only on the candidates who truly matter.
            </p>

            <div className="space-y-5">
              {CHECKLIST.map(({ title, desc }) => (
                <div key={title} className="flex gap-4">
                  <div className="w-5 h-5 rounded-full bg-teal-600/20 border border-teal-600/40 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-teal-400" />
                  </div>
                  <div>
                    <div className="font-medium mb-0.5">{title}</div>
                    <div className="text-sm text-slate-400">{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — import mockup */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center gap-3">
              <Upload className="w-4 h-4 text-teal-400" />
              <span className="text-sm font-medium">Import candidates</span>
              <Badge className="ml-auto bg-green-950 text-green-400 border-green-900 text-xs">
                Ready
              </Badge>
            </div>

            <div className="p-5 space-y-3">
              {CANDIDATES.map(({ name, role, phone, status }) => (
                <div
                  key={name}
                  className="flex items-center justify-between bg-slate-800/40 border border-slate-700/30 rounded-xl px-4 py-3 hover:border-slate-700/60 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-slate-600 to-slate-700 rounded-full flex items-center justify-center text-xs font-bold">
                      {name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{name}</div>
                      <div className="text-xs text-slate-500">
                        {role} · {phone}
                      </div>
                    </div>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusClasses(status)}`}>
                    {status}
                  </span>
                </div>
              ))}

              <div className="pt-2 flex gap-3">
                <Button className="flex-1 bg-teal-600 hover:bg-teal-500 text-sm h-9">
                  <Upload className="w-3.5 h-3.5 mr-2" />
                  Import CSV
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800 text-sm h-9"
                >
                  Connect ATS
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
