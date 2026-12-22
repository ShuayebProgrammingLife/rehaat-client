import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function AdminCategoriesPage() {
  return (
    <DashboardPlaceholder
      title="Manage Categories"
      description="Create, edit, activate, or safely delete product categories."
      emptyTitle="No categories loaded yet"
      emptyDescription="Category CRUD controls connected to /api/v1/admin/categories will appear here."
    />
  );
}
