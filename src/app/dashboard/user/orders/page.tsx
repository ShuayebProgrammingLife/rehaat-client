"use client";

import Link from "next/link";
import { useState } from "react";
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { useApiQuery } from "@/lib/api-client";
import { formatBDT, formatDate } from "@/lib/format";

type OrderRow = {
  _id: string;
  amount: number;
  status: string;
  paymentStatus: string;
  snapshot: { title: string; price: number; image: string; categoryName: string };
  createdAt: string;
};

export default function UserOrdersPage() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) params.set("status", status);

  const query = useApiQuery<OrderRow[]>(
    ["user-orders", status, page],
    `/api/v1/orders?${params.toString()}`,
  );

  const allRows = query.data?.data ?? [];
  const term = q.trim().toLowerCase();
  const rows = term
    ? allRows.filter(
        (row) =>
          row._id.toLowerCase().includes(term) ||
          row.snapshot.title.toLowerCase().includes(term),
      )
    : allRows;
  const meta = query.data?.meta;

  const columns: DataTableColumn<OrderRow>[] = [
    {
      id: "order",
      header: "Order",
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{row.snapshot.title}</p>
          <p className="font-mono text-xs text-muted-foreground">#{row._id.slice(-8)}</p>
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
      header: "Order Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      id: "date",
      header: "Placed",
      cell: (row) => <span className="text-sm text-muted-foreground">{formatDate(row.createdAt)}</span>,
    },
    {
      id: "actions",
      header: "Actions",
      cell: (row) => (
        <Button asChild variant="outline" size="sm">
          <Link href={`/dashboard/user/orders/${row._id}`}>View details</Link>
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Orders"
        description="Track your purchases, payment status, and deliveries."
      />

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row._id}
        loading={query.isLoading}
        error={query.isError ? query.error.message : null}
        onRetry={() => void query.refetch()}
        emptyTitle="No orders yet"
        emptyDescription="Items you purchase on ReHaat will appear here."
        emptyAction={
          <Button asChild>
            <Link href="/listings">Browse listings</Link>
          </Button>
        }
        searchValue={q}
        onSearchChange={setQ}
        searchPlaceholder="Search by order ID or listing title"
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
