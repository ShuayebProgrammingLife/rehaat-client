import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default async function UserOrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <DashboardPlaceholder
      title="Order Details"
      description={`Order reference: ${id}`}
      emptyTitle="Order details will load here"
      emptyDescription="Listing summary, seller info, payment status, and order timeline will appear here."
    />
  );
}
