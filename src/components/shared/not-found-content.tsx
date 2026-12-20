import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NotFoundContent() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <span className="flex size-20 items-center justify-center rounded-full bg-accent text-primary">
        <SearchX className="size-10" aria-hidden="true" />
      </span>
      <p className="mt-6 font-heading text-6xl font-bold tracking-tight text-primary">
        404
      </p>
      <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        The link may be broken, or the listing may have been sold or removed.
        Try searching the marketplace instead.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg">
          <Link href="/">Back to home</Link>
        </Button>
        <Button
          asChild
          size="lg"
          variant="outline"
          className="border-primary text-primary hover:bg-accent"
        >
          <Link href="/listings">Browse listings</Link>
        </Button>
      </div>
    </section>
  );
}
