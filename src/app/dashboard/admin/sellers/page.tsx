import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function AdminSellersPage() {
  return (
    <DashboardPlaceholder
      title="Manage Sellers"
      description="Review pending seller applications and manage approved sellers."
      emptyTitle="No seller applications yet"
      emptyDescription="Pending, approved, and rejected seller accounts will appear here."
    />
  );
}
