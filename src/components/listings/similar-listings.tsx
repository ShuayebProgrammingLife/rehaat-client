import { ListingCard, LISTING_GRID } from "@/components/listings/listing-card";
import { SectionHeader } from "@/components/shared/section-header";
import { apiGet, type ListingCardData } from "@/lib/api";

export async function SimilarListings({
  categorySlug,
  excludeId,
}: {
  categorySlug: string;
  excludeId: string;
}) {
  let items: ListingCardData[];
  try {
    const response = await apiGet<ListingCardData[]>(
      `/api/v1/listings?category=${encodeURIComponent(categorySlug)}&sort=popular&limit=5`,
    );
    items = response.data.filter((item) => item._id !== excludeId).slice(0, 4);
  } catch {
    return null; // Similar listings are a bonus, so hide the section if they cannot load.
  }

  if (items.length === 0) return null;

  return (
    <section aria-labelledby="similar-heading" className="mt-14">
      <div id="similar-heading">
        <SectionHeader
          title="Similar listings"
          href={`/categories/${categorySlug}`}
          linkLabel="See more"
        />
      </div>
      <div className={LISTING_GRID}>
        {items.map((item) => (
          <ListingCard key={item._id} listing={item} />
        ))}
      </div>
    </section>
  );
}
