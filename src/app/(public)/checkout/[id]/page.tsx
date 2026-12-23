import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { ApiError, apiGet, type ListingDetail } from "@/lib/api";
import { auth } from "@/lib/auth";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(`/checkout/${id}`)}`);
  }

  let listing: ListingDetail;
  try {
    listing = (await apiGet<ListingDetail>(`/api/v1/listings/${encodeURIComponent(id)}`)).data;
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
      notFound();
    }
    throw err;
  }

  if (listing.status === "sold") {
    return (
      <section className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">This item has already been sold</h1>
        <p className="mt-2 text-muted-foreground">
          Please browse other approved listings on ReHaat.
        </p>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Checkout</h1>
      <CheckoutForm listing={listing} />
    </section>
  );
}
