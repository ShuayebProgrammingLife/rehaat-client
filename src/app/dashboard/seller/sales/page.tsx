"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { OrderActions } from "@/components/orders/order-actions";
import { useApiQuery } from "@/lib/api-client";
import { formatBDT, formatDate } from "@/lib/format";

type SellerOrderRow = {
  _id: string;
  amount: number;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
  paymentStatus: "unpaid" | "paid" | "failed" | "refunded";
  snapshot: { title: string };
  shippingAddress: { fullName: string; phone: string; address: string; city: string };
  createdAt: string;
};

export default function SellerSalesPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) params.set("status", status);

  const query = useApiQuery<SellerOrderRow[]>(
    ["seller-orders", status, page],
    `/api/v1/seller/orders?${params.toString()}`,
  );

  const rows = query.data?.data ?? [];
  const meta = query.data?.meta;

  const columns: DataTableColumn<SellerOrderRow>[] = [
    {
      id: "item",
      header: "Item & Order",
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{row.snapshot.title}</p>
          <p className="font-mono text-xs text-muted-foreground">
            #{row._id.slice(-8)} · {formatDate(row.createdAt)}
          </p>
        </div>
      ),
    },
    {
      id: "buyer",
      header: "Buyer & Shipping",
      cell: (row) => (
        <div className="text-xs">
          <p className="font-medium text-foreground">{row.shippingAddress.fullName}</p>
          {row.paymentStatus === "paid" ? (
            <p className="text-muted-foreground">
              {row.shippingAddress.phone} · {row.shippingAddress.address}, {row.shippingAddress.city}
            </p>
          ) : (
            <p className="text-muted-foreground">Contact details unlock after payment</p>
          )}
        </div>
      ),
    },
    {
      id: "amount",
      header: "Amount",
      cell: (row) => <span className="font-medium tabular-nums">{formatBDT(row.amount)}</span>,
    },
    {
      id: "payment",
      header: "Payment",
      cell: (row) => <StatusBadge status={row.paymentStatus} />,
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      id: "actions",
      header: "Actions",
      cell: (row) => (
        <OrderActions
          order={row}
          actor="seller"
          onUpdated={() => {
            void queryClient.invalidateQueries({ queryKey: ["seller-orders"] });
          }}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Sales"
        description="Orders placed for your listings. Mark confirmed orders as shipped once dispatched."
      />

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row._id}
        loading={query.isLoading}
        error={query.isError ? query.error.message : null}
        onRetry={() => void query.refetch()}
        emptyTitle="No sales yet"
        emptyDescription="Confirmed buyer orders for your listings will appear here."
        filters={
          <select
            aria-label="Filter by order status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </select>
        }
        page={meta?.page}
        totalPages={meta?.totalPages}
        total={meta?.total}
        onPageChange={setPage}
      />
    </div>
  );
}
