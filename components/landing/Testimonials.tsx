import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";

interface Testimonial {
  quote: string;
  name: string;
  role: string;
  rating: number;
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "We used to spend 2 full days doing phone screens every week. Now our AI handles 200 candidates overnight and we just review the top 20 in the morning.",
    name: "Priya Sharma",
    role: "Head of Talent, Fintech Startup",
    rating: 5,
  },
  {
    quote:
      "The screening quality is genuinely better than junior recruiters. It asks smart follow-ups, catches inconsistencies, and never misses a red flag.",
    name: "Marcus Chen",
    role: "VP People, Series B SaaS",
    rating: 5,
  },
  {
    quote:
      "Candidates love it too — they can interview at 10pm after work. Our offer acceptance rate jumped 30% just from the scheduling flexibility.",
    name: "Elena Rodriguez",
    role: "Recruiting Lead, Remote-first Company",
    rating: 5,
  },
];

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <Badge className="mb-4 bg-slate-800 text-slate-300 border-slate-700 text-xs">
            Recruiter stories
          </Badge>
          <h2 className="text-4xl font-bold mb-4">Recruiting teams love it</h2>
          <p className="text-slate-400 text-lg">
            Hear from teams that&apos;ve transformed their hiring pipeline
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map(({ quote, name, role, rating }) => (
            <div
              key={name}
              className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors"
            >
              <div className="flex gap-1 mb-5">
                {Array(rating)
                  .fill(0)
                  .map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
              </div>
              <p className="text-slate-300 text-sm leading-relaxed mb-6 italic">
                &ldquo;{quote}&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-gradient-to-br from-teal-600 to-cyan-600 rounded-full flex items-center justify-center text-xs font-bold shrink-0">
                  {name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div>
                  <div className="text-sm font-medium">{name}</div>
                  <div className="text-xs text-slate-500">{role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
