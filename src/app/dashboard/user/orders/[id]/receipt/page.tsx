"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Printer } from "lucide-react";
import { ErrorState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiQuery } from "@/lib/api-client";
import { formatBDT, formatDate } from "@/lib/format";

type OrderDetail = {
  _id: string;
  amount: number;
  status: string;
  paymentStatus: string;
  snapshot: { title: string; price: number; categoryName: string };
  shippingAddress: { fullName: string; phone: string; address: string; city: string };
  createdAt: string;
};

export default function OrderReceiptPage() {
  const { id } = useParams<{ id: string }>();
  const query = useApiQuery<OrderDetail>(
    ["user-order", id],
    `/api/v1/orders/${encodeURIComponent(id)}`,
  );

  if (query.isLoading) {
    return <Skeleton className="mx-auto h-80 max-w-xl rounded-xl" />;
  }

  if (query.isError || !query.data?.data) {
    return <ErrorState title="Receipt unavailable" description={query.error?.message} />;
  }

  const order = query.data.data;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex items-center justify-between gap-3 print:hidden">
        <Button asChild variant="outline" size="sm">
          <Link href={`/dashboard/user/orders/${order._id}`}>Back to order</Link>
        </Button>
        <Button size="sm" onClick={() => window.print()}>
          <Printer className="size-4" aria-hidden="true" />
          Print receipt
        </Button>
      </div>

      <article className="space-y-6 rounded-xl border bg-card p-8 print:border-none print:p-0 print:shadow-none">
        <header className="flex items-start justify-between border-b pb-4">
          <div>
            <h1 className="text-2xl font-bold">ReHaat Payment Receipt</h1>
            <p className="text-sm text-muted-foreground">Order #{order._id}</p>
          </div>
          <p className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</p>
        </header>

        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Billed to</dt>
            <dd className="font-medium">{order.shippingAddress.fullName}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Phone</dt>
            <dd>{order.shippingAddress.phone}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Delivery address</dt>
            <dd>{order.shippingAddress.address}, {order.shippingAddress.city}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Payment status</dt>
            <dd className="font-semibold uppercase">{order.paymentStatus}</dd>
          </div>
        </dl>

        <div className="border-t pt-4">
          <div className="flex items-center justify-between text-sm">
            <span>{order.snapshot.title} ({order.snapshot.categoryName})</span>
            <span className="font-medium tabular-nums">{formatBDT(order.amount)}</span>
          </div>
          <div className="mt-4 flex items-center justify-between border-t pt-4 text-lg font-bold">
            <span>Total Paid</span>
            <span className="tabular-nums">{formatBDT(order.amount)}</span>
          </div>
        </div>
      </article>
    </div>
  );
}
