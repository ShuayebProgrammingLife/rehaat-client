import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function UserReviewsPage() {
  return (
    <DashboardPlaceholder
      title="My Reviews"
      description="Manage feedback you have left for delivered orders."
      emptyTitle="No reviews submitted yet"
      emptyDescription="Once an order is delivered, you can leave one rating and review here."
    />
  );
}
