import { Badge } from "@/components/ui/badge";
import { Brain, FileText, BarChart3, Calendar, Globe, Shield } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface Feature {
  icon: LucideIcon;
  title: string;
  desc: string;
}

const FEATURES: Feature[] = [
  {
    icon: Brain,
    title: "Intelligent questioning",
    desc: "AI adapts follow-up questions dynamically based on candidate responses, creating natural, in-depth conversations.",
  },
  {
    icon: FileText,
    title: "Full transcripts & summaries",
    desc: "Every call is transcribed verbatim with an AI-generated summary, key highlights, and red flag tags.",
  },
  {
    icon: BarChart3,
    title: "Candidate scoring & ranking",
    desc: "Candidates are scored on technical skills, communication, culture fit, and role-specific criteria — automatically.",
  },
  {
    icon: Calendar,
    title: "Auto interview scheduling",
    desc: "Qualified candidates are instantly offered available interview slots synced with your team's calendar.",
  },
  {
    icon: Globe,
    title: "30+ language support",
    desc: "Screen international candidates in their native language. Our AI voice agent is natural and fluent in each.",
  },
  {
    icon: Shield,
    title: "Compliant & bias-aware",
    desc: "GDPR compliant with bias-aware screening frameworks and transparent AI decision logs for every candidate.",
  },
];

export default function Features() {
  return (
    <section id="features" className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-slate-800 text-slate-300 border-slate-700 text-xs">
            What&apos;s included
          </Badge>
          <h2 className="text-4xl sm:text-5xl font-bold mb-5">
            Everything your recruiting team needs
          </h2>
          <p className="text-slate-400 text-lg max-w-lg mx-auto">
            Built specifically for modern hiring teams that want to move faster without
            sacrificing candidate quality.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="group bg-slate-900/50 border border-slate-800 rounded-2xl p-6 hover:border-teal-800/50 hover:bg-slate-900/80 transition-all duration-300"
            >
              <div className="w-10 h-10 rounded-xl bg-teal-600/10 border border-teal-600/20 flex items-center justify-center mb-5 group-hover:bg-teal-600/20 group-hover:border-teal-600/40 transition-all duration-300">
                <Icon className="w-5 h-5 text-teal-400" />
              </div>
              <h3 className="font-semibold mb-2 group-hover:text-white transition-colors">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
