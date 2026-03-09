import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Mic, Users } from "lucide-react";
import AuthCTAButton from "./AuthCTAButton";

export default function CallToAction() {
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto text-center">
        <div className="relative bg-gradient-to-b from-slate-900 to-[#080910] border border-slate-800 rounded-3xl py-20 px-8 overflow-hidden">
          {/* Background glow */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-72 bg-teal-600/15 rounded-full blur-3xl" />
          </div>

          <div className="relative">
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/30">
                <Mic className="w-5 h-5" />
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-slate-400" />
                <span className="text-sm text-slate-400">2,400+ recruiters onboarded</span>
              </div>
            </div>

            <Badge className="mb-6 bg-teal-600/15 text-teal-300 border-teal-500/25 text-xs">
              Get started today
            </Badge>

            <h2 className="text-4xl sm:text-5xl font-bold mb-6 leading-tight">
              Ready to automate your first batch of screening calls?
            </h2>
            <p className="text-slate-400 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
              Import your candidates and let our AI start screening within 5 minutes. No setup
              calls. No long onboarding. Just results.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <AuthCTAButton
                size="lg"
                mode="sign-up"
                className="bg-teal-600 hover:bg-teal-500 h-12 px-8 text-base font-medium shadow-xl shadow-teal-600/30"
              >
                Start for free
                <ArrowRight className="ml-2 w-4 h-4" />
              </AuthCTAButton>
              <Button
                size="lg"
                variant="outline"
                className="h-12 px-8 text-base border-slate-700 text-slate-300 hover:bg-slate-800/60"
              >
                Book a demo
              </Button>
            </div>

            <p className="mt-6 text-sm text-slate-600">
              50 free calls · No credit card required · Set up in 5 minutes
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
