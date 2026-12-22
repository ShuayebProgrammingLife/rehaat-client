import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function SellerPurchasesPage() {
  return (
    <DashboardPlaceholder
      title="My Purchases"
      description="Orders you have placed as a buyer on ReHaat."
      emptyTitle="No purchases yet"
      emptyDescription="Items you buy from other sellers will appear here."
    />
  );
}
