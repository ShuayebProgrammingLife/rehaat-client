import Image from "next/image";
import Link from "next/link";
import { ImageOff, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Condition, ListingCardData } from "@/lib/api";
import { CONDITION_LABELS, formatBDT } from "@/lib/format";

export const LISTING_GRID = "grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4";

const conditionStyles: Record<Condition, string> = {
  new: "bg-green-100 text-green-800",
  "like-new": "bg-teal-100 text-teal-800",
  used: "bg-amber-100 text-amber-900",
  refurbished: "bg-slate-200 text-slate-800",
};

type ListingImage = {
  src: string;
  fit?: "contain";
  credit?: {
    href: string;
    label: string;
  };
};

const demoImageByTitle = new Map<string, ListingImage>([
  ["iphone 12 128gb", { src: "/images/listing-iphone.jpg" }],
  [
    "canon eos 200d dslr with kit lens",
    {
      src: "/images/listing-camera.jpg",
      credit: {
        href: "https://commons.wikimedia.org/wiki/File:Canon_EOS_200D_-_02.jpg",
        label: "DYVER · resized · CC BY-SA 4.0",
      },
    },
  ],
  ["three-seater fabric sofa", { src: "/images/listing-sofa.jpg" }],
  ["yamaha fz-s v2", { src: "/images/listing-yamaha.jpg" }],
  ["samsung galaxy a52 6/128", { src: "/images/listing-samsung.jpg" }],
  ["dell latitude 7490 core i5", { src: "/images/listing-laptop.jpg" }],
  ["sony wh-1000xm4 headphones", { src: "/images/listing-headphones.jpg" }],
  [
    "xiaomi redmi note 11 4/64",
    {
      src: "/images/listing-redmi.jpg",
      fit: "contain",
      credit: {
        href: "https://commons.wikimedia.org/wiki/File:Redmi_Note_11_front.jpg",
        label: "Maksdroider · resized · CC BY-SA 4.0",
      },
    },
  ],
]);

function getListingImage(listing: ListingCardData): ListingImage | undefined {
  const image = listing.images[0];
  if (!image) {
    return undefined;
  }
  if (!/^https:\/\/picsum\.photos\/seed\/rehaat-\d+\/800\/600$/.test(image)) {
    return { src: image };
  }
  return demoImageByTitle.get(listing.title.toLowerCase());
}

export function ConditionBadge({ condition }: { condition: Condition }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${conditionStyles[condition]}`}
    >
      {CONDITION_LABELS[condition]}
    </span>
  );
}

export function ListingCard({ listing }: { listing: ListingCardData }) {
  const image = getListingImage(listing);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Link
          href={`/listings/${listing._id}`}
          tabIndex={-1}
          aria-hidden="true"
          className="absolute inset-0 block"
        >
          {image ? (
            <Image
              src={image.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className={`transition-transform duration-300 group-hover:scale-105 ${
                image.fit === "contain" ? "object-contain" : "object-cover"
              }`}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <ImageOff className="size-8" />
            </div>
          )}
          {listing.isFeatured && (
            <span className="absolute left-2 top-2 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
              Featured
            </span>
          )}
        </Link>
        {image?.credit && (
          <a
            href={image.credit.href}
            target="_blank"
            rel="noopener noreferrer"
            title="Image resized for the listing card"
            className="absolute bottom-1 right-1 z-10 rounded bg-black/70 px-1.5 py-0.5 text-[9px] leading-tight text-white"
          >
            {image.credit.label}
          </a>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {listing.category?.name ?? "Uncategorized"}
          </span>
          <ConditionBadge condition={listing.condition} />
        </div>

        <h3 className="line-clamp-1 text-base font-semibold leading-snug">
          {listing.title}
        </h3>

        <p className="hidden min-h-10 line-clamp-2 text-sm text-muted-foreground sm:block">
          {listing.shortDescription}
        </p>

        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{listing.location}</span>
        </p>

        <div className="mt-auto flex flex-col gap-2 border-t pt-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-lg font-semibold tabular-nums">
            {formatBDT(listing.price)}
          </span>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-primary text-primary hover:bg-accent"
          >
            <Link href={`/listings/${listing._id}`}>View Details</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}

export function ListingCardSkeleton() {
  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-xl border bg-card"
      aria-hidden="true"
    >
      <div className="aspect-[4/3] animate-pulse bg-muted" />
      <div className="flex flex-1 flex-col gap-3 p-3 sm:p-4">
        <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
        <div className="hidden h-10 animate-pulse rounded bg-muted sm:block" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
        <div className="mt-auto h-9 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

export function ListingGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className={LISTING_GRID} role="status" aria-label="Loading listings">
      {Array.from({ length: count }).map((_, i) => (
        <ListingCardSkeleton key={i} />
      ))}
    </div>
  );
}
