import { Badge } from "@/components/ui/badge";
import { Upload, PhoneCall, Calendar } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface Step {
  step: string;
  icon: LucideIcon;
  title: string;
  desc: string;
  bgColor: string;
  borderColor: string;
  iconColor: string;
  stepColor: string;
}

const STEPS: Step[] = [
  {
    step: "01",
    icon: Upload,
    title: "Import candidates",
    desc: "Upload a CSV, paste a list, or connect your ATS. Add names, phone numbers, and the job role — takes under 60 seconds.",
    bgColor: "bg-emerald-600/15",
    borderColor: "border-emerald-600/25",
    iconColor: "text-emerald-400",
    stepColor: "text-emerald-500",
  },
  {
    step: "02",
    icon: PhoneCall,
    title: "AI calls & screens",
    desc: "Our voice agent calls each candidate, conducts a structured screening interview, asks smart follow-ups, and scores answers in real-time.",
    bgColor: "bg-teal-600/15",
    borderColor: "border-teal-600/25",
    iconColor: "text-teal-400",
    stepColor: "text-teal-500",
  },
  {
    step: "03",
    icon: Calendar,
    title: "Interviews scheduled",
    desc: "Top candidates are automatically offered interview slots. You get a ranked report with full transcripts and AI scoring to review.",
    bgColor: "bg-cyan-600/15",
    borderColor: "border-cyan-600/25",
    iconColor: "text-cyan-400",
    stepColor: "text-cyan-500",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-slate-800 text-slate-300 border-slate-700 text-xs">
            3-step process
          </Badge>
          <h2 className="text-4xl sm:text-5xl font-bold mb-5">
            From import to interview in minutes
          </h2>
          <p className="text-slate-400 text-lg max-w-lg mx-auto">
            No complex setup. Just import your candidates and let our AI handle everything else.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 relative">
          {/* Connector line */}
          <div className="hidden md:block absolute top-12 left-[calc(33.33%-40px)] right-[calc(33.33%-40px)] h-px bg-gradient-to-r from-transparent via-teal-700/50 to-transparent" />

          {STEPS.map(({ step, icon: Icon, title, desc, bgColor, borderColor, iconColor, stepColor }) => (
            <div
              key={step}
              className="relative bg-slate-900/60 border border-slate-800 rounded-2xl p-7 hover:border-slate-700 transition-all hover:-translate-y-1 duration-300"
            >
              <div className={`w-12 h-12 rounded-xl ${bgColor} border ${borderColor} flex items-center justify-center mb-5`}>
                <Icon className={`w-6 h-6 ${iconColor}`} />
              </div>
              <div className={`text-sm font-bold mb-2 ${stepColor}`}>{step}</div>
              <h3 className="text-xl font-semibold mb-3">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
