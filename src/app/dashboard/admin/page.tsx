import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function AdminOverviewPage() {
  return (
    <DashboardPlaceholder
      title="Admin Overview"
      description="Platform-wide statistics, revenue trends, and moderation queues."
      stats={["Total Users", "Total Sellers", "Active Listings", "Total Revenue"]}
      showChart
      emptyTitle="Analytics coming next"
      emptyDescription="MongoDB aggregation pipeline metrics and monthly charts will render here."
    />
  );
}
