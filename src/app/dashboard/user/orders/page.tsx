import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function UserOrdersPage() {
  return (
    <DashboardPlaceholder
      title="My Orders"
      description="View order status, payment receipts, and confirm deliveries."
      emptyTitle="No orders yet"
      emptyDescription="Items you purchase will appear here with tracking and receipt options."
    />
  );
}
