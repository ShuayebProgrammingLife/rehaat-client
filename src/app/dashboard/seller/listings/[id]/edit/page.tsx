import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <DashboardPlaceholder
      title="Edit Listing"
      description={`Listing ID: ${id}`}
      emptyTitle="Listing editor coming next"
      emptyDescription="Updating a listing will send it back for administrator review."
    />
  );
}
