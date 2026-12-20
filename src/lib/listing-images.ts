export type ListingImage = {
  src: string;
  fit?: "contain";
};

// Temporary: maps the demo listings to local photos. Delete this file's map once sellers upload real images.
const demoImageByTitle = new Map<string, ListingImage>([
  ["iphone 12 128gb", { src: "/images/listing-iphone.jpg" }],
  ["canon eos 200d dslr with kit lens", { src: "/images/listing-camera.jpg" }],
  ["three-seater fabric sofa", { src: "/images/listing-sofa.jpg" }],
  ["yamaha fz-s v2", { src: "/images/listing-yamaha.jpg" }],
  ["samsung galaxy a52 6/128", { src: "/images/listing-samsung.jpg" }],
  ["dell latitude 7490 core i5", { src: "/images/listing-laptop.jpg" }],
  ["sony wh-1000xm4 headphones", { src: "/images/listing-headphones.jpg" }],
  ["xiaomi redmi note 11 4/64", { src: "/images/listing-redmi.jpg", fit: "contain" }],
]);

// Demo seed data used random placeholder photos that do not match the product.
const DEMO_PLACEHOLDER = /^https:\/\/picsum\.photos\/seed\/rehaat-\d+\/800\/600$/;

export function getListingImages(listing: { title: string; images: string[] }): ListingImage[] {
  return listing.images.flatMap((src) => {
    if (!DEMO_PLACEHOLDER.test(src)) return [{ src }];
    const demo = demoImageByTitle.get(listing.title.toLowerCase());
    return demo ? [demo] : [];
  });
}

export function getListingImage(listing: { title: string; images: string[] }): ListingImage | undefined {
  return getListingImages(listing)[0];
}