import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export default function UserProfilePage() {
  return (
    <DashboardPlaceholder
      title="Profile Settings"
      description="Update your name, profile photo, phone number, and address."
      emptyTitle="Profile editor coming next"
      emptyDescription="Your account details will be editable from this page."
    />
  );
}
