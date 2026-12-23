"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

type Props = {
  listingId: string;
  sellerId: string;
  sold: boolean;
};

export function BuyPanel({ listingId, sellerId, sold }: Props) {
  const { data: session, isPending } = authClient.useSession();

  if (sold) {
    return (
      <Button disabled size="lg" className="h-12 w-full">
        Sold
      </Button>
    );
  }

  if (isPending) {
    return (
      <div
        className="h-12 animate-pulse rounded-lg bg-muted"
        aria-hidden="true"
      />
    );
  }

  if (!session) {
    return (
      <div className="space-y-2">
        <Button asChild variant="cta" size="lg" className="h-12 w-full">
          <Link href="/login">Buy Now</Link>
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          You will be asked to log in first.
        </p>
      </div>
    );
  }

  if (session.user.id === sellerId) {
    return (
      <div className="space-y-2 rounded-lg bg-accent p-4 text-sm">
        <p className="font-medium text-primary">This is your listing.</p>
        <Button asChild variant="outline" className="w-full">
          <Link href={`/dashboard/seller/listings/${listingId}/edit`}>
            Edit listing
          </Link>
        </Button>
      </div>
    );
  }

  if (session.user.role === "admin") {
    return (
      <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
        Administrator accounts cannot place orders.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <Button asChild variant="cta" size="lg" className="h-12 w-full">
        <Link href={`/checkout/${listingId}`}>Buy Now</Link>
      </Button>
      <Button asChild variant="outline" className="w-full">
        <Link href={`/dashboard/messages?listing=${encodeURIComponent(listingId)}&to=${encodeURIComponent(sellerId)}`}>
          Message Seller
        </Link>
      </Button>
    </div>
  );
}
