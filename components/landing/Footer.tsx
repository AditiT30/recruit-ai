import { Mic } from "lucide-react";

const FOOTER_LINKS = [
  { title: "Product", links: ["Features", "Pricing", "Changelog", "Roadmap"] },
  { title: "Company", links: ["About", "Blog", "Careers", "Press"] },
  { title: "Legal", links: ["Privacy", "Terms", "Security", "Compliance"] },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/60 py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row justify-between gap-10">
          {/* Brand */}
          <div className="max-w-xs">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-7 h-7 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-md flex items-center justify-center">
                <Mic className="w-3.5 h-3.5" />
              </div>
              <span className="font-semibold">RecruitAI</span>
            </div>
            <p className="text-slate-500 text-sm leading-relaxed">
              The AI voice agent that automates your entire candidate screening and scheduling
              pipeline.
            </p>
          </div>

          {/* Links */}
          <div className="grid grid-cols-3 gap-12 text-sm">
            {FOOTER_LINKS.map(({ title, links }) => (
              <div key={title}>
                <div className="text-white font-medium mb-4">{title}</div>
                <div className="space-y-2.5">
                  {links.map((link) => (
                    <div
                      key={link}
                      className="text-slate-500 hover:text-slate-300 cursor-pointer transition-colors"
                    >
                      {link}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800/60 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-600 text-sm">© 2025 RecruitAI, Inc. All rights reserved.</p>
          <p className="text-slate-600 text-sm">Built for modern recruiting teams</p>
        </div>
      </div>
    </footer>
  );
}
