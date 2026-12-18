import { Suspense } from "react";
import { CtaBand } from "@/components/home/cta-band";
import { FeaturedListings } from "@/components/home/featured-listings";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import {
  CategoryGridSkeleton,
  PopularCategories,
} from "@/components/home/popular-categories";
import { Testimonials } from "@/components/home/testimonials";
import { WhyChoose } from "@/components/home/why-choose";
import { ListingGridSkeleton } from "@/components/listings/listing-card";
import { SectionHeader } from "@/components/shared/section-header";

export default function HomePage() {
  return (
    <>
      <Hero />

      <section id="featured" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeader
          title="Featured listings"
          subtitle="Hand-picked and freshly approved items from verified sellers."
          href="/listings"
        />
        <Suspense fallback={<ListingGridSkeleton count={8} />}>
          <FeaturedListings />
        </Suspense>
      </section>

      <section id="categories" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <SectionHeader
          title="Popular categories"
          subtitle="Jump straight to what you are looking for."
          href="/categories"
          linkLabel="All categories"
        />
        <Suspense fallback={<CategoryGridSkeleton />}>
          <PopularCategories />
        </Suspense>
      </section>

      <HowItWorks />
      <WhyChoose />
      <Testimonials />
      <CtaBand />
    </>
  );
}
