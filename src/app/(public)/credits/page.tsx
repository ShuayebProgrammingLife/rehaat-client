import type { Metadata } from "next";
import { IMAGE_CREDITS } from "@/lib/image-credits";

export const metadata: Metadata = {
  title: "Image Credits",
  description: "Attribution for photographs used on ReHaat.",
};

export default function CreditsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Image credits</h1>
      <p className="mt-3 text-muted-foreground">
        Some photographs on ReHaat are shared under open licenses. Thank you to
        the photographers. Images are resized for display.
      </p>

      <ul className="mt-8 flex flex-col gap-4">
        {IMAGE_CREDITS.map((credit) => (
          <li key={credit.file} className="rounded-xl border bg-card p-5">
            <p className="font-semibold">{credit.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Photo by {credit.author}.{" "}
              <a
                href={credit.licenseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                {credit.license}
              </a>
              .{" "}
              <a
                href={credit.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                Original source
              </a>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
