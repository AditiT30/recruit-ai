import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, ArrowRight, Mic, Sparkles } from "lucide-react";
import AuthCTAButton from "./AuthCTAButton";

const WAVE_HEIGHTS = [3, 5, 8, 6, 9, 7, 4, 6, 8, 5, 3, 7, 9, 6, 4, 8, 5, 3, 7, 6];
const IDLE_HEIGHTS = [2, 3, 2, 3, 2, 2, 3, 2, 2, 3, 2, 3, 2, 2, 3, 2, 3, 2, 2, 3];

const ANALYSIS_SCORES = [
  { label: "Communication", score: "92", colorClass: "bg-green-950/50 border-green-900/40", labelClass: "text-green-400", scoreClass: "text-green-300" },
  { label: "Technical Fit", score: "87", colorClass: "bg-teal-950/50 border-teal-900/40", labelClass: "text-teal-400", scoreClass: "text-teal-300" },
  { label: "Culture Match", score: "94", colorClass: "bg-cyan-950/50 border-cyan-900/40", labelClass: "text-cyan-400", scoreClass: "text-cyan-300" },
];

export default function Hero() {
  return (
    <section className="relative pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Headline & CTAs */}
        <div className="text-center max-w-4xl mx-auto">
          <Badge className="mb-6 bg-teal-600/15 text-teal-300 border-teal-500/25 px-4 py-1.5 text-xs font-medium inline-flex items-center gap-1.5">
            <Sparkles className="w-3 h-3" />
            AI-Powered Voice Recruitment — Now in Beta
          </Badge>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-[1.08]">
            Your AI recruiter that{" "}
            <span className="bg-gradient-to-r from-teal-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent">
              calls candidates
            </span>{" "}
            for you
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Import your candidate list and our AI voice agent instantly calls each one —
            conducting screening interviews, answering questions, and booking next-round
            interviews. Fully automated.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <AuthCTAButton
              size="lg"
              mode="sign-up"
              className="bg-teal-600 hover:bg-teal-500 h-12 px-8 text-base font-medium shadow-xl shadow-teal-600/30 w-full sm:w-auto"
            >
              Start screening candidates
              <ArrowRight className="ml-2 w-4 h-4" />
            </AuthCTAButton>
            <Button
              size="lg"
              variant="outline"
              className="h-12 px-8 text-base border-slate-700 text-slate-300 hover:bg-slate-800/60 w-full sm:w-auto"
            >
              Watch 2-min demo
            </Button>
          </div>

          <p className="mt-5 text-sm text-slate-600">
            Free for first 50 calls · No credit card required · Set up in 5 minutes
          </p>
        </div>

        {/* Live call mockup */}
        <div className="mt-16 max-w-3xl mx-auto">
          <div
            className="bg-slate-900/70 backdrop-blur-sm border border-slate-800 rounded-2xl overflow-hidden shadow-2xl"
            style={{ animation: "float 6s ease-in-out infinite" }}
          >
            {/* Window chrome */}
            <div className="flex items-center gap-2 px-5 py-3.5 border-b border-slate-800 bg-slate-900/80">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
              <div className="w-3 h-3 rounded-full bg-green-500/80" />
              <span className="ml-3 text-slate-500 text-xs font-medium">Live screening call</span>
              <div className="ml-auto flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-green-400 text-xs font-medium">Recording</span>
              </div>
            </div>

            <div className="p-5 grid sm:grid-cols-2 gap-4">
              {/* AI Agent side */}
              <div className="bg-teal-950/30 border border-teal-900/30 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative">
                    <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-full flex items-center justify-center">
                      <Mic className="w-5 h-5" />
                    </div>
                    <div
                      className="absolute inset-0 rounded-full border-2 border-teal-400/40"
                      style={{ animation: "pulse-ring 1.5s ease-out infinite" }}
                    />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">RecruitAI Agent</div>
                    <div className="text-xs text-teal-400">Speaking...</div>
                  </div>
                </div>

                {/* Animated waveform */}
                <div className="flex items-center gap-0.5 h-10 px-1">
                  {WAVE_HEIGHTS.map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-teal-400 rounded-full origin-bottom"
                      style={{
                        height: `${h * 10}%`,
                        animation: `wave ${0.5 + (i % 5) * 0.15}s ease-in-out infinite alternate`,
                        animationDelay: `${i * 0.06}s`,
                      }}
                    />
                  ))}
                </div>

                <p className="mt-3 text-xs text-slate-300 italic leading-relaxed">
                  &ldquo;Can you walk me through your experience with React and how you&apos;ve handled state management at scale?&rdquo;
                </p>
              </div>

              {/* Candidate side */}
              <div className="bg-slate-800/40 border border-slate-700/40 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-slate-600 to-slate-700 rounded-full flex items-center justify-center text-sm font-bold">
                    SJ
                  </div>
                  <div>
                    <div className="text-sm font-semibold">Sarah Johnson</div>
                    <div className="text-xs text-slate-500">Frontend Engineer · Applicant</div>
                  </div>
                </div>

                {/* Idle waveform */}
                <div className="flex items-center gap-0.5 h-10 px-1">
                  {IDLE_HEIGHTS.map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-slate-600 rounded-full"
                      style={{ height: `${h * 10}%` }}
                    />
                  ))}
                </div>

                <p className="mt-3 text-xs text-slate-500 italic">Listening...</p>
              </div>
            </div>

            {/* AI analysis strip */}
            <div className="px-5 pb-5">
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/40">
                <div className="flex items-center gap-1.5 mb-3">
                  <Brain className="w-3.5 h-3.5 text-teal-400" />
                  <span className="text-xs text-slate-400 font-medium">Real-time AI analysis</span>
                  <div className="ml-auto flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-xs text-green-400">Live</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {ANALYSIS_SCORES.map(({ label, score, colorClass, labelClass, scoreClass }) => (
                    <div key={label} className={`${colorClass} border rounded-lg p-2.5 text-center`}>
                      <div className={`text-xs ${labelClass} mb-0.5`}>{label}</div>
                      <div className={`text-xl font-bold ${scoreClass}`}>{score}%</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
