import { Zap, Clock, PhoneCall, Star } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface Stat {
  value: string;
  label: string;
  icon: LucideIcon;
}

const STATS: Stat[] = [
  { value: "10×", label: "Faster screening", icon: Zap },
  { value: "80%", label: "Less recruiter time", icon: Clock },
  { value: "50k+", label: "Calls completed", icon: PhoneCall },
  { value: "94%", label: "Candidate satisfaction", icon: Star },
];

export default function Stats() {
  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="bg-gradient-to-br from-emerald-950/60 via-slate-900/60 to-cyan-950/60 border border-teal-900/25 rounded-3xl p-10 sm:p-14">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 text-center">
            {STATS.map(({ value, label, icon: Icon }) => (
              <div key={label} className="space-y-2">
                <Icon className="w-5 h-5 text-teal-400 mx-auto" />
                <div className="text-4xl sm:text-5xl font-bold bg-gradient-to-b from-white to-slate-300 bg-clip-text text-transparent">
                  {value}
                </div>
                <div className="text-slate-400 text-sm">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
