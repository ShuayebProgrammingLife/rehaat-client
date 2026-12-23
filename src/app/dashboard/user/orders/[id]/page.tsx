"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Printer } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { OrderActions } from "@/components/orders/order-actions";
import { ErrorState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiQuery } from "@/lib/api-client";
import { formatBDT, formatDate } from "@/lib/format";

type OrderDetail = {
  _id: string;
  listingId: string;
  sellerId: string;
  amount: number;
  currency: string;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
  paymentStatus: "unpaid" | "paid" | "failed" | "refunded";
  snapshot: { title: string; price: number; image: string; categoryName: string };
  shippingAddress: { fullName: string; phone: string; address: string; city: string; notes?: string };
  timeline: Array<{ status: string; at: string }>;
  refundRequest?: { reason: string; status: string; rejectionReason?: string };
  createdAt: string;
};

type ReviewRow = { _id: string; orderId: string };

const STEPPER = ["pending", "confirmed", "shipped", "delivered"] as const;
const STEP_LABELS: Record<string, string> = {
  pending: "Placed",
  confirmed: "Paid & Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
};

export default function UserOrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const orderQuery = useApiQuery<OrderDetail>(
    ["user-order", id],
    `/api/v1/orders/${encodeURIComponent(id)}`,
  );

  const reviewsQuery = useApiQuery<ReviewRow[]>(
    ["user-reviews", "check"],
    "/api/v1/reviews/me?limit=50",
  );

  const order = orderQuery.data?.data;
  const hasReview = Boolean(
    reviewsQuery.data?.data?.some((review) => review.orderId === id),
  );

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["user-order", id] });
    void queryClient.invalidateQueries({ queryKey: ["user-orders"] });
    void queryClient.invalidateQueries({ queryKey: ["user-reviews"] });
  };

  if (orderQuery.isLoading) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading order details">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (orderQuery.isError || !order) {
    return (
      <div className="space-y-3">
        <ErrorState
          title="Could not load order"
          description={orderQuery.error?.message || "Order not found."}
        />
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => void orderQuery.refetch()}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  const currentStepIndex = STEPPER.indexOf(order.status as (typeof STEPPER)[number]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Order #${order._id.slice(-8)}`}
        description={`Placed on ${formatDate(order.createdAt)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={order.paymentStatus} />
            <StatusBadge status={order.status} />
            {order.paymentStatus === "paid" && (
              <Button asChild variant="outline" size="sm">
                <Link href={`/dashboard/user/orders/${order._id}/receipt`}>
                  <Printer className="size-4" aria-hidden="true" />
                  Print receipt
                </Link>
              </Button>
            )}
          </div>
        }
      />

      {/* Timeline stepper */}
      <section aria-label="Order progress" className="rounded-xl border bg-card p-6">
        <ol className="grid gap-4 sm:grid-cols-4">
          {STEPPER.map((step, idx) => {
            const reached = currentStepIndex >= idx;
            const entry = order.timeline.find((t) => t.status === step);
            return (
              <li key={step} className="flex items-start gap-3">
                <span
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                    reached
                      ? "bg-primary text-primary-foreground"
                      : "border bg-background text-muted-foreground"
                  }`}
                >
                  {reached ? <Check className="size-4" aria-hidden="true" /> : idx + 1}
                </span>
                <div>
                  <p className={`text-sm font-medium ${reached ? "text-foreground" : "text-muted-foreground"}`}>
                    {STEP_LABELS[step]}
                  </p>
                  {entry && (
                    <p className="text-xs text-muted-foreground">{formatDate(entry.at)}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Listing & amount */}
        <section className="space-y-4 rounded-xl border bg-card p-6">
          <h2 className="text-lg font-semibold">Item summary</h2>
          <div className="flex items-center gap-4">
            {order.snapshot.image && (
              <div className="size-20 shrink-0 overflow-hidden rounded-lg border bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={order.snapshot.image}
                  alt={order.snapshot.title}
                  className="size-full object-cover"
                />
              </div>
            )}
            <div className="min-w-0 space-y-1">
              <Link
                href={`/listings/${order.listingId}`}
                className="line-clamp-2 font-medium hover:text-primary hover:underline"
              >
                {order.snapshot.title}
              </Link>
              <p className="text-xs text-muted-foreground">{order.snapshot.categoryName}</p>
              <p className="text-lg font-semibold tabular-nums">{formatBDT(order.amount)}</p>
            </div>
          </div>

          <div className="border-t pt-4">
            <OrderActions
              order={order}
              actor="buyer"
              hasReview={hasReview}
              onUpdated={refresh}
            />
          </div>
        </section>

        {/* Shipping & refund info */}
        <section className="space-y-4 rounded-xl border bg-card p-6">
          <h2 className="text-lg font-semibold">Shipping details</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Recipient</dt>
              <dd className="font-medium">{order.shippingAddress.fullName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Phone</dt>
              <dd>{order.shippingAddress.phone}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Address</dt>
              <dd className="text-right">
                {order.shippingAddress.address}, {order.shippingAddress.city}
              </dd>
            </div>
            {order.shippingAddress.notes && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Notes</dt>
                <dd className="text-right">{order.shippingAddress.notes}</dd>
              </div>
            )}
          </dl>

          {order.refundRequest && (
            <div className="rounded-lg border bg-muted/40 p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">Refund request</span>
                <StatusBadge status={order.refundRequest.status} />
              </div>
              <p className="mt-1 text-muted-foreground">{order.refundRequest.reason}</p>
              {order.refundRequest.rejectionReason && (
                <p className="mt-1 text-destructive">
                  Rejection reason: {order.refundRequest.rejectionReason}
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
