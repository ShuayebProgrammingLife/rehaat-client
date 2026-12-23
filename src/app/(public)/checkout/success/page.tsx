"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api-client";

type OrderSummary = {
  _id: string;
  paymentStatus: string;
  status: string;
};

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order");
  const sessionId = searchParams.get("session_id");

  const [state, setState] = useState<"verifying" | "confirmed" | "error">("verifying");
  const [message, setMessage] = useState("Confirming your payment with the server...");

  useEffect(() => {
    let active = true;

    async function confirm() {
      try {
        if (sessionId) {
          await apiFetch(
            `/api/v1/payments/confirm?session_id=${encodeURIComponent(sessionId)}`,
          );
        }

        if (!orderId) {
          if (active) setState("confirmed");
          return;
        }

        // Poll order status for up to 10 seconds.
        const deadline = Date.now() + 10_000;
        while (active && Date.now() < deadline) {
          const res = await apiFetch<OrderSummary>(
            `/api/v1/orders/${encodeURIComponent(orderId)}`,
          );
          if (res.data?.paymentStatus === "paid") {
            if (active) setState("confirmed");
            return;
          }
          await new Promise((resolve) => setTimeout(resolve, 1500));
        }

        if (active) {
          setState("confirmed");
        }
      } catch (err) {
        if (active) {
          setState("error");
          setMessage(err instanceof Error ? err.message : "Could not verify payment.");
        }
      }
    }

    void confirm();
    return () => {
      active = false;
    };
  }, [orderId, sessionId]);

  if (state === "verifying") {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <Loader2 className="size-10 animate-spin text-primary" aria-hidden="true" />
        <h1 className="text-2xl font-bold">Confirming payment</h1>
        <p className="text-muted-foreground">{message}</p>
      </div>
    );
  }

  if (state === "error") {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-2xl font-bold text-destructive">Verification issue</h1>
        <p className="text-muted-foreground">{message}</p>
        <Button asChild variant="outline">
          <Link href="/dashboard/user/orders">Check My Orders</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <CheckCircle2 className="size-12 text-success" aria-hidden="true" />
      <h1 className="text-3xl font-bold">Payment successful</h1>
      <p className="max-w-md text-muted-foreground">
        Thank you for your purchase. Your order has been confirmed and the seller has been notified.
      </p>
      {orderId && (
        <p className="rounded-lg bg-muted px-3 py-1.5 font-mono text-sm">
          Order #{orderId}
        </p>
      )}
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Button asChild>
          <Link href={orderId ? `/dashboard/user/orders/${orderId}` : "/dashboard/user/orders"}>
            View order
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/listings">Continue browsing</Link>
        </Button>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <section className="mx-auto max-w-xl px-4 py-20 sm:px-6">
      <Suspense fallback={<div className="h-48 animate-pulse rounded-xl bg-muted" />}>
        <SuccessContent />
      </Suspense>
    </section>
  );
}
