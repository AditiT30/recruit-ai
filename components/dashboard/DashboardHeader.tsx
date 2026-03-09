"use client";

import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { Bell } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Home",
  "/dashboard/jobs": "Jobs",
  "/dashboard/candidates": "Candidates",
  "/dashboard/schedules": "Schedules & Interviews",
  "/dashboard/settings": "Settings",
};

export default function DashboardHeader() {
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname] ?? "Dashboard";

  return (
    <header className="sticky top-0 z-50 flex h-14 shrink-0 items-center gap-2 border-b border-white/5 bg-[#080910]/80 backdrop-blur-md px-4">
      <SidebarTrigger className="text-slate-400 hover:text-white hover:bg-white/5 -ml-1" />
      <Separator orientation="vertical" className="h-4 bg-white/10" />
      <h1 className="text-sm font-semibold text-white">{title}</h1>

      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-slate-400 hover:text-white hover:bg-white/5"
        >
          <Bell className="h-4 w-4" />
        </Button>
        <UserButton />
      </div>
    </header>
  );
}
