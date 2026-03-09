const COMPANIES = ["Stripe", "Notion", "Linear", "Figma", "Vercel", "Loom"];

export default function SocialProof() {
  return (
    <section className="border-y border-slate-800/40 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <p className="text-center text-slate-600 text-sm mb-8 uppercase tracking-widest font-medium">
          Trusted by recruiting teams at
        </p>
        <div className="flex flex-wrap justify-center items-center gap-10">
          {COMPANIES.map((name) => (
            <span
              key={name}
              className="text-lg font-semibold text-slate-600 tracking-tight hover:text-slate-400 transition-colors cursor-default"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
