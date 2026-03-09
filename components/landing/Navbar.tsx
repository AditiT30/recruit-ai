"use client";

import { useState } from "react";
import { Mic, Menu, X } from "lucide-react";
import AuthCTAButton from "./AuthCTAButton";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-white/5 backdrop-blur-md bg-[#080910]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-lg flex items-center justify-center shadow-lg shadow-teal-500/30">
              <Mic className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-lg tracking-tight">RecruitAI</span>
          </div>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
            <a href="#how-it-works" className="hover:text-white transition-colors">How it works</a>
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#testimonials" className="hover:text-white transition-colors">Testimonials</a>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <AuthCTAButton variant="ghost" size="sm" mode="sign-in" className="text-slate-400 hover:text-white hover:bg-white/5">
              Sign in
            </AuthCTAButton>
            <AuthCTAButton size="sm" mode="sign-up" className="bg-teal-600 hover:bg-teal-500 shadow-lg shadow-teal-600/25 font-medium">
              Get started free
            </AuthCTAButton>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden text-slate-400 p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/5 bg-[#0d0e1a] px-4 py-4 space-y-3">
          {["How it works", "Features", "Pricing", "Testimonials"].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/\s+/g, "-")}`}
              className="block text-slate-400 hover:text-white py-2 text-sm transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              {item}
            </a>
          ))}
          <div className="pt-2 flex gap-3">
            <AuthCTAButton variant="outline" size="sm" mode="sign-in" className="border-slate-700 text-slate-300 hover:bg-slate-800 flex-1">
              Sign in
            </AuthCTAButton>
            <AuthCTAButton size="sm" mode="sign-up" className="bg-teal-600 hover:bg-teal-500 flex-1">
              Get started
            </AuthCTAButton>
          </div>
        </div>
      )}
    </nav>
  );
}
