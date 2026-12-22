import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function AdminListingsPage() {
  return (
    <DashboardPlaceholder
      title="Manage Listings"
      description="Approve, reject, feature, or remove listings across the platform."
      emptyTitle="No listings in moderation queue"
      emptyDescription="Platform listings and moderation controls will appear here."
    />
  );
}
