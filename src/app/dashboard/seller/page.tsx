import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function SellerOverviewPage() {
  return (
    <DashboardPlaceholder
      title="Seller Overview"
      description="Monitor your listings, orders received, revenue, and pending shipments."
      stats={["Total Listings", "Orders Received", "Sales Revenue", "Pending Shipments"]}
      showChart
      emptyTitle="No sales activity yet"
      emptyDescription="Approved listings and incoming orders will appear here."
    />
  );
}
