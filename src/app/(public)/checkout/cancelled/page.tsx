import Link from "next/link";
import { Ban } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CheckoutCancelledPage() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-20 text-center sm:px-6">
      <Ban className="size-12 text-warning" aria-hidden="true" />
      <h1 className="text-3xl font-bold">Checkout cancelled</h1>
      <p className="text-muted-foreground">
        You cancelled the payment before it finished. You can try again from your orders while the reservation is still active.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Button asChild>
          <Link href="/dashboard/user/orders">View my orders</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/listings">Browse listings</Link>
        </Button>
      </div>
    </section>
  );
}
