import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function UserOverviewPage() {
  return (
    <DashboardPlaceholder
      title="Buyer Overview"
      description="Track your orders, spending, saved items, and recent reviews."
      stats={["Total Orders", "Total Spent", "Wishlist Count", "Recent Reviews"]}
      emptyTitle="No recent activity yet"
      emptyDescription="Your recent orders and reviews will appear here once you start buying."
    />
  );
}
