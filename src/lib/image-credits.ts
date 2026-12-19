export type ImageCredit = {
  file: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
};

// Add one entry for every photo that needs attribution. The /credits page renders this list.
export const IMAGE_CREDITS: ImageCredit[] = [
  {
    file: "listing-camera.jpg",
    title: "Canon EOS 200D",
    author: "DYVER",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Canon_EOS_200D_-_02.jpg",
  },
  {
    file: "listing-redmi.jpg",
    title: "Redmi Note 11 (front)",
    author: "Maksdroider",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Redmi_Note_11_front.jpg",
  },
];