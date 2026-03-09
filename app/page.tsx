import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import SocialProof from "@/components/landing/SocialProof";
import HowItWorks from "@/components/landing/HowItWorks";
import Features from "@/components/landing/Features";
import Stats from "@/components/landing/Stats";
import WorkflowDetail from "@/components/landing/WorkflowDetail";
import Testimonials from "@/components/landing/Testimonials";
import Pricing from "@/components/landing/Pricing";
import CallToAction from "@/components/landing/CallToAction";
import Footer from "@/components/landing/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#080910] text-white overflow-x-hidden">
      {/* Ambient background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-60 -right-60 w-[600px] h-[600px] bg-teal-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -left-60 w-[500px] h-[500px] bg-cyan-600/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-emerald-700/8 rounded-full blur-3xl" />
      </div>

      <Navbar />
      <Hero />
      <SocialProof />
      <HowItWorks />
      <Features />
      <Stats />
      <WorkflowDetail />
      <Testimonials />
      <Pricing />
      <CallToAction />
      <Footer />
    </div>
  );
}
/*
 When you call db.select().from(candidates):
  1. Drizzle builds a SQL string: SELECT * FROM candidates
  2. Passes it to the neon() executor
  3. Neon driver sends it as an HTTPS request to Neon's serverless
   proxy
  4. Proxy forwards it to your actual Postgres instance
  5. Result comes back as JSON → Drizzle maps it to typed objects
*/
