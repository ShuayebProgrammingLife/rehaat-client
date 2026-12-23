import Link from "next/link";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CheckoutFailedPage() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-20 text-center sm:px-6">
      <XCircle className="size-12 text-destructive" aria-hidden="true" />
      <h1 className="text-3xl font-bold">Payment failed</h1>
      <p className="text-muted-foreground">
        We could not complete your payment. The item reservation has been released and no charge was confirmed.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Button asChild>
          <Link href="/listings">Browse listings</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard/user/orders">My orders</Link>
        </Button>
      </div>
    </section>
  );
}
