import { PageHeader } from "@/components/dashboard/page-header";
import { ListingForm } from "@/components/seller/listing-form";

export default function CreateListingPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Create Listing"
        description="Submit a new pre-owned item for administrator approval."
      />
      <ListingForm />
    </div>
  );
}
