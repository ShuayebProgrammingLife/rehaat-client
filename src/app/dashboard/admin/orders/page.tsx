import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function AdminOrdersPage() {
  return (
    <DashboardPlaceholder
      title="Manage Orders"
      description="Search orders, monitor statuses, and process refund requests."
      emptyTitle="No orders yet"
      emptyDescription="All marketplace orders and refund controls will appear here."
    />
  );
}
