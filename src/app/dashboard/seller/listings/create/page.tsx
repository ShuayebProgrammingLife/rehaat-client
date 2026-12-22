import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function CreateListingPage() {
  return (
    <DashboardPlaceholder
      title="Create Listing"
      description="Submit a new product listing for administrator moderation."
      emptyTitle="Listing form coming next"
      emptyDescription="Title, description, category, condition, price, location, and image upload will live here."
    />
  );
}
