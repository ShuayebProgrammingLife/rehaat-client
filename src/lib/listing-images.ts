export type ListingImage = {
  src: string;
  fit?: "contain";
};

export function getListingImages(listing: { title: string; images: string[] }): ListingImage[] {
  return listing.images.filter(Boolean).map((src) => ({ src }));
}

export function getListingImage(listing: { title: string; images: string[] }): ListingImage | undefined {
  return getListingImages(listing)[0];
}
