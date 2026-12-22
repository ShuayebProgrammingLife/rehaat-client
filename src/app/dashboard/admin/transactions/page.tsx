import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function AdminTransactionsPage() {
  return (
    <DashboardPlaceholder
      title="Manage Transactions"
      description="Monitor payment transactions and platform-wide revenue."
      emptyTitle="No transactions yet"
      emptyDescription="Verified payment records will appear here."
    />
  );
}
