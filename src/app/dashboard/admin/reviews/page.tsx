import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function AdminReviewsPage() {
  return (
    <DashboardPlaceholder
      title="Manage Reviews"
      description="Review buyer feedback and remove abusive or fraudulent reviews."
      emptyTitle="No reviews yet"
      emptyDescription="Submitted buyer reviews across the platform will appear here."
    />
  );
}
