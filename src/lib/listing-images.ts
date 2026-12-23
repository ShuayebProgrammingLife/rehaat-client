export type ListingImage = {
  src: string;
  fit?: "contain";
};

const demoImageByTitle = new Map<string, ListingImage>([
  ["iphone 12 128gb", { src: "/images/listing-iphone.jpg" }],
  ["samsung galaxy a52 6/128", { src: "/images/listing-samsung.jpg" }],
  ["dell latitude 7490 core i5", { src: "/images/listing-laptop.jpg" }],
  ["sony wh-1000xm4 headphones", { src: "/images/listing-headphones.jpg" }],
  ["canon eos 200d dslr with kit lens", { src: "/images/listing-camera.jpg" }],
  ["xiaomi redmi note 11 4/64", { src: "/images/listing-redmi.jpg", fit: "contain" }],
  ["wooden study desk", { src: "/images/WoodenStudyDesk.jpeg" }],
  ["three-seater fabric sofa", { src: "/images/listing-sofa.jpg" }],
  ["queen size bed frame with mattress", { src: "/images/Queen Size Bed Frame with Mattress.jpg" }],
  ["steel wardrobe 3 door", { src: "/images/Steel Wardrobe 3 Door.jpg" }],
  ["yamaha fz-s v2", { src: "/images/listing-yamaha.jpg" }],
  ["honda cb hornet 160r", { src: "/images/Honda CB Hornet 160R.webp" }],
  ["hero hunk 150r", { src: "/images/Hero Hunk 150R.jpg" }],
  ["giant atx 830 mountain bicycle", { src: "/images/home-bicycle.jpg" }],
  ["hsc physics and chemistry guide set", { src: "/images/HSC Physics and Chemistry Guide Set.jpg" }],
  ["introduction to algorithms 3rd edition", { src: "/images/Introduction to Algorithms 3rd Edition .jpg" }],
  ["bangla novel collection, 10 books", { src: "/images/Bangla Novel Collection, 10 Books.webp" }],
  ["leather jacket size m", { src: "/images/Leather Jacket Size M.jpeg" }],
  ["nike air max sneakers size 42", { src: "/images/Nike Air Max Sneakers Size 42.webp" }],
  ["formal panjabi set", { src: "/images/Formal Panjabi Set.jpeg" }],
  ["walton 220l refrigerator", { src: "/images/Walton 220L Refrigerator.jpeg" }],
  ["vision rice cooker 2.8l", { src: "/images/Vision Rice Cooker 2.8L.webp" }],
  ["panasonic microwave oven 25l", { src: "/images/Panasonic Microwave Oven 25L.webp" }],
  ["walton ceiling fan 56 inch", { src: "/images/Walton Ceiling Fan 56 inch.jpg" }],
]);

const DEMO_PLACEHOLDER = /^https:\/\/picsum\.photos\/seed\/rehaat-\d+\/800\/600$/;

export function getListingImages(listing: { title: string; images: string[] }): ListingImage[] {
  return listing.images.filter(Boolean).flatMap((src) => {
    if (!DEMO_PLACEHOLDER.test(src)) return [{ src }];
    const demo = demoImageByTitle.get(listing.title.toLowerCase());
    return demo ? [demo] : [];
  });
}

export function getListingImage(listing: { title: string; images: string[] }): ListingImage | undefined {
  return getListingImages(listing)[0];
}
