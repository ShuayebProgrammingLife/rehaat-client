import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { QueryProvider } from "@/components/providers/query-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { auth } from "@/lib/auth";

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login?next=/dashboard/user");
  }

  return (
    <QueryProvider>
      <TooltipProvider>
        <DashboardShell user={session.user}>{children}</DashboardShell>
      </TooltipProvider>
    </QueryProvider>
  );
}
