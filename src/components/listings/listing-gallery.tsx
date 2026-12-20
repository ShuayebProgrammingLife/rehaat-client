"use client";

import Image from "next/image";
import { useState } from "react";
import { CategoryIcon } from "@/components/shared/category-icon";
import type { ListingImage } from "@/lib/listing-images";

type Props = {
  images: ListingImage[];
  title: string;
  categorySlug?: string;
  sold?: boolean;
};

export function ListingGallery({
  images,
  title,
  categorySlug,
  sold = false,
}: Props) {
  const [active, setActive] = useState(0);
  const current = images[active];

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted">
        {current ? (
          <Image
            key={current.src}
            src={current.src}
            alt={`${title}, photo ${active + 1} of ${images.length}`}
            fill
            preload
            sizes="(min-width: 1024px) 60vw, 100vw"
            className={
              current.fit === "contain" ? "object-contain" : "object-cover"
            }
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-accent text-primary">
            <CategoryIcon
              slug={categorySlug}
              className="size-20 opacity-70"
              strokeWidth={1.25}
            />
            <span className="sr-only">No photo available for this listing</span>
          </div>
        )}
        {sold && (
          <span className="absolute left-3 top-3 rounded-full bg-foreground px-3 py-1 text-sm font-semibold text-background">
            Sold
          </span>
        )}
      </div>

      {images.length > 1 && (
        <ul
          className="flex gap-2 overflow-x-auto pb-1"
          aria-label="Listing photos"
        >
          {images.map((image, index) => (
            <li key={image.src} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show photo ${index + 1}`}
                aria-pressed={index === active}
                className={`relative block size-20 overflow-hidden rounded-lg border-2 bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  index === active ? "border-primary" : "border-transparent"
                }`}
              >
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
