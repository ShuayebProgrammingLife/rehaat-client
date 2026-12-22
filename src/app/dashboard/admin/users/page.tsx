import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function AdminUsersPage() {
  return (
    <DashboardPlaceholder
      title="Manage Users"
      description="Search buyer accounts, view orders, ban or unban, and promote to seller."
      emptyTitle="No users loaded yet"
      emptyDescription="User management table and actions will be connected here."
    />
  );
}
