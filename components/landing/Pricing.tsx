import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, ChevronRight } from "lucide-react";

interface Plan {
  name: string;
  price: string;
  period: string;
  desc: string;
  calls: string;
  features: string[];
  cta: string;
  highlight: boolean;
}

const PLANS: Plan[] = [
  {
    name: "Starter",
    price: "$49",
    period: "/mo",
    desc: "Perfect for small teams just getting started with AI screening.",
    calls: "100 calls/mo",
    features: ["AI voice screening", "Full transcripts", "Email summaries", "Basic scoring"],
    cta: "Start free trial",
    highlight: false,
  },
  {
    name: "Growth",
    price: "$149",
    period: "/mo",
    desc: "For growing teams that screen hundreds of candidates each month.",
    calls: "500 calls/mo",
    features: [
      "Everything in Starter",
      "Auto scheduling",
      "ATS integrations",
      "Advanced AI scoring",
      "Slack notifications",
    ],
    cta: "Get started",
    highlight: true,
  },
  {
    name: "Scale",
    price: "$499",
    period: "/mo",
    desc: "For high-volume teams running thousands of screens monthly.",
    calls: "Unlimited calls",
    features: [
      "Everything in Growth",
      "Custom question sets",
      "Multilingual support",
      "Priority support",
      "Dedicated CSM",
    ],
    cta: "Talk to sales",
    highlight: false,
  },
];

export default function Pricing() {
  return (
    <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <Badge className="mb-4 bg-slate-800 text-slate-300 border-slate-700 text-xs">
            Simple pricing
          </Badge>
          <h2 className="text-4xl font-bold mb-4">Pay for calls, not seats</h2>
          <p className="text-slate-400 text-lg max-w-md mx-auto">
            No per-user pricing. No hidden fees. Just straightforward call-based plans.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {PLANS.map(({ name, price, period, desc, calls, features, cta, highlight }) => (
            <div
              key={name}
              className={`relative rounded-2xl p-6 border transition-all duration-300 ${
                highlight
                  ? "bg-teal-950/40 border-teal-700/60 shadow-xl shadow-teal-900/20"
                  : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
              }`}
            >
              {highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-teal-600 text-white border-0 text-xs shadow-lg">
                    Most popular
                  </Badge>
                </div>
              )}

              <div className="mb-5">
                <div className="text-sm font-semibold text-slate-400 mb-1">{name}</div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">{price}</span>
                  <span className="text-slate-400 text-sm">{period}</span>
                </div>
                <div className="text-xs text-teal-400 mt-1 font-medium">{calls}</div>
                <p className="text-sm text-slate-400 mt-3 leading-relaxed">{desc}</p>
              </div>

              <div className="space-y-2.5 mb-6">
                {features.map((f) => (
                  <div key={f} className="flex items-center gap-2.5 text-sm">
                    <Check className="w-4 h-4 text-teal-400 shrink-0" />
                    <span className="text-slate-300">{f}</span>
                  </div>
                ))}
              </div>

              <Button
                className={`w-full h-10 text-sm font-medium ${
                  highlight
                    ? "bg-teal-600 hover:bg-teal-500 shadow-lg shadow-teal-600/20"
                    : "bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200"
                }`}
              >
                {cta}
                <ChevronRight className="ml-1.5 w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
