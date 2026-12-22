import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { auth } from "@/lib/auth";

export default async function SellerDashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?next=/dashboard/seller");
  if (session.user.role !== "seller") redirect("/unauthorized");

  const status = session.user.sellerStatus ?? "pending";
  if (status !== "approved") {
    const isRejected = status === "rejected";
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <PageHeader
          title="Seller Application Status"
          description={
            isRejected
              ? "Your seller application was not approved."
              : "Your seller account is waiting for administrator approval."
          }
          actions={<StatusBadge status={status} />}
        />
        <div className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
          {isRejected
            ? "You can still browse and buy items on ReHaat. Contact support if you believe this was a mistake."
            : "Once an administrator approves your account, you will gain full access to listing creation and sales management."}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
