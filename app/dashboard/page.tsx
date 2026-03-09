import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  return (
    <div className="p-6">
      {/* Welcome card */}
      <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="flex items-center gap-4">
          {user.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.imageUrl}
              alt="Profile"
              className="h-12 w-12 rounded-full border-2 border-teal-600/40"
            />
          )}
          <div>
            <h2 className="text-lg font-bold text-white">
              Welcome back, {user.firstName ?? user.emailAddresses[0]?.emailAddress}!
            </h2>
            <p className="text-sm text-slate-400">
              {user.emailAddresses[0]?.emailAddress}
            </p>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Active Jobs", value: "0", accent: "text-teal-400" },
          { label: "Candidates", value: "0", accent: "text-cyan-400" },
          { label: "Calls Made", value: "0", accent: "text-blue-400" },
          { label: "Interviews Scheduled", value: "0", accent: "text-purple-400" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-5"
          >
            <p className="text-sm text-slate-400">{stat.label}</p>
            <p className={`mt-1 text-3xl font-bold ${stat.accent}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Empty state */}
      <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900/60 p-10 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-teal-600/15">
          <span className="text-2xl">🚀</span>
        </div>
        <h3 className="text-base font-semibold text-white">Your dashboard is ready</h3>
        <p className="mt-2 text-sm text-slate-400">
          Import candidates and let RecruitAI handle the screening calls automatically.
        </p>
      </div>
    </div>
  );
}
