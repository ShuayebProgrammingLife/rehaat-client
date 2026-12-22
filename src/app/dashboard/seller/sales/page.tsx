import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function SellerSalesPage() {
  return (
    <DashboardPlaceholder
      title="My Sales"
      description="Track incoming buyer orders and update shipping status."
      emptyTitle="No sales yet"
      emptyDescription="Orders placed for your listings will appear here."
    />
  );
}
