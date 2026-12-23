import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { BecomeSellerPanel } from "@/components/dashboard/become-seller-panel";
import { auth } from "@/lib/auth";

export default async function SellerDashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?next=/dashboard/seller");
  if (session.user.role !== "seller") redirect("/unauthorized");

  const status = session.user.sellerStatus ?? "pending";
  if (status !== "approved") {
    return (
      <BecomeSellerPanel
        title="Seller Application Status"
        description={
          status === "rejected"
            ? "Your seller application was rejected. Review the reason below and reapply when ready."
            : "Your seller account needs administrator approval before you can create listings."
        }
      />
    );
  }

  return <>{children}</>;
}
