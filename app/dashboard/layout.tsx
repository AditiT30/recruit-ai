import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import AppSidebar from "@/components/dashboard/AppSidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  return (
    <SidebarProvider
      style={
        {
          "--sidebar": "#0d1117",
          "--sidebar-foreground": "#cbd5e1",
          "--sidebar-border": "#1e2636",
          "--sidebar-accent": "#162032",
          "--sidebar-accent-foreground": "#f1f5f9",
          "--sidebar-primary": "#0d9488",
          "--sidebar-primary-foreground": "#ffffff",
          "--sidebar-ring": "#0d9488",
        } as React.CSSProperties
      }
    >
      <AppSidebar
        user={{
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.emailAddresses[0]?.emailAddress ?? "",
          imageUrl: user.imageUrl,
        }}
      />
      <SidebarInset className="bg-[#080910] text-white">
        <DashboardHeader />
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
