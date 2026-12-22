import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function UserWishlistPage() {
  return (
    <DashboardPlaceholder
      title="Wishlist"
      description="Saved listings you want to revisit later."
      emptyTitle="Your wishlist is empty"
      emptyDescription="Save listings while browsing to keep track of them here."
    />
  );
}
