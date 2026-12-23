"use client";

import { useState } from "react";
import { Check, Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ListingDetail } from "@/lib/api";
import { apiFetch } from "@/lib/api-client";
import { formatBDT } from "@/lib/format";
import { getListingImage } from "@/lib/listing-images";

type ShippingErrors = Partial<Record<"fullName" | "phone" | "address" | "city", string>>;

const STEPS = ["Details", "Payment", "Done"] as const;

export function CheckoutForm({ listing }: { listing: ListingDetail }) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState(listing.location || "");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<ShippingErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const image = getListingImage(listing);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: ShippingErrors = {};
    if (fullName.trim().length < 2) nextErrors.fullName = "Enter your full name.";
    if (phone.trim().length < 6) nextErrors.phone = "Enter a valid phone number.";
    if (address.trim().length < 5) nextErrors.address = "Enter your full delivery address.";
    if (city.trim().length < 2) nextErrors.city = "Enter your city.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await apiFetch<{ order: { _id: string }; redirectUrl: string }>(
        "/api/v1/orders",
        {
          method: "POST",
          body: {
            listingId: listing._id,
            shippingAddress: {
              fullName: fullName.trim(),
              phone: phone.trim(),
              address: address.trim(),
              city: city.trim(),
              notes: notes.trim() || undefined,
            },
          },
        },
      );
      if (res.data?.redirectUrl) {
        window.location.assign(res.data.redirectUrl);
        return;
      }
      toast.error("Could not start payment session.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Stepper */}
      <ol aria-label="Checkout steps" className="flex items-center justify-center gap-3 text-sm sm:gap-6">
        {STEPS.map((label, index) => {
          const active = index === 0;
          return (
            <li key={label} className="flex items-center gap-2">
              <span
                className={`flex size-7 items-center justify-center rounded-full text-xs font-semibold ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "border bg-card text-muted-foreground"
                }`}
              >
                {index < 0 ? <Check className="size-4" /> : index + 1}
              </span>
              <span className={active ? "font-semibold text-foreground" : "text-muted-foreground"}>
                {label}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-xl border bg-card p-6">
          <h2 className="text-xl font-semibold">Shipping details</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="checkout-name" className="mb-1.5 block text-sm font-medium">
                Full name
              </label>
              <Input
                id="checkout-name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors((c) => ({ ...c, fullName: undefined }));
                }}
                aria-invalid={Boolean(errors.fullName)}
              />
              {errors.fullName && (
                <p role="alert" className="mt-1 text-sm text-destructive">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-phone" className="mb-1.5 block text-sm font-medium">
                Phone number
              </label>
              <Input
                id="checkout-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((c) => ({ ...c, phone: undefined }));
                }}
                aria-invalid={Boolean(errors.phone)}
              />
              {errors.phone && (
                <p role="alert" className="mt-1 text-sm text-destructive">{errors.phone}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="checkout-address" className="mb-1.5 block text-sm font-medium">
              Street address
            </label>
            <Input
              id="checkout-address"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                if (errors.address) setErrors((c) => ({ ...c, address: undefined }));
              }}
              aria-invalid={Boolean(errors.address)}
            />
            {errors.address && (
              <p role="alert" className="mt-1 text-sm text-destructive">{errors.address}</p>
            )}
          </div>

          <div>
            <label htmlFor="checkout-city" className="mb-1.5 block text-sm font-medium">
              City
            </label>
            <Input
              id="checkout-city"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                if (errors.city) setErrors((c) => ({ ...c, city: undefined }));
              }}
              aria-invalid={Boolean(errors.city)}
            />
            {errors.city && (
              <p role="alert" className="mt-1 text-sm text-destructive">{errors.city}</p>
            )}
          </div>

          <div>
            <label htmlFor="checkout-notes" className="mb-1.5 block text-sm font-medium">
              Delivery notes (optional)
            </label>
            <Textarea
              id="checkout-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Landmark or preferred delivery time"
            />
          </div>

          <Button
            type="submit"
            variant="cta"
            size="lg"
            disabled={submitting}
            className="h-12 w-full sm:w-auto"
          >
            <Lock className="size-4" aria-hidden="true" />
            {submitting ? "Redirecting to payment..." : "Proceed to payment"}
          </Button>
        </form>

        {/* Summary card (display only) */}
        <aside className="h-fit space-y-4 rounded-xl border bg-card p-6">
          <h2 className="text-lg font-semibold">Order summary</h2>
          <div className="flex gap-3">
            {image && (
              <div className="size-20 shrink-0 overflow-hidden rounded-lg border bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.src} alt={listing.title} className="size-full object-cover" />
              </div>
            )}
            <div className="min-w-0">
              <p className="line-clamp-2 font-medium">{listing.title}</p>
              <p className="text-xs text-muted-foreground">
                {listing.category?.name ?? "Uncategorized"} · {listing.location}
              </p>
            </div>
          </div>

          <dl className="space-y-2 border-t pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Item price</dt>
              <dd className="font-medium tabular-nums">{formatBDT(listing.price)}</dd>
            </div>
            <div className="flex justify-between border-t pt-2 text-base font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatBDT(listing.price)}</dd>
            </div>
          </dl>

          <p className="text-xs text-muted-foreground">
            The final amount is always verified from our database on the server before charging.
          </p>
        </aside>
      </div>
    </div>
  );
}
