import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function SellerListingsPage() {
  return (
    <DashboardPlaceholder
      title="My Listings"
      description="View, edit, and manage all listings you have submitted."
      emptyTitle="No listings yet"
      emptyDescription="Create your first listing to submit it for administrator approval."
    />
  );
}
