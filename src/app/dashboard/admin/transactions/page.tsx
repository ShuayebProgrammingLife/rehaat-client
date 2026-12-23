"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { useApiQuery } from "@/lib/api-client";
import { formatBDT, formatDate } from "@/lib/format";

type TransactionRow = {
  _id: string;
  transactionId: string;
  orderId: string;
  amount: number;
  method: string;
  status: string;
  createdAt: string;
  buyer?: { name: string; email: string };
  seller?: { name: string; email: string };
};

export default function AdminTransactionsPage() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) params.set("status", status);

  const query = useApiQuery<TransactionRow[]>(
    ["admin-transactions", status, page],
    `/api/v1/admin/transactions?${params.toString()}`,
  );

  const rows = query.data?.data ?? [];
  const meta = query.data?.meta;
  const netRevenue = typeof meta?.netRevenue === "number" ? meta.netRevenue : 0;

  const columns: DataTableColumn<TransactionRow>[] = [
    {
      id: "tx",
      header: "Transaction",
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-mono text-xs font-medium">{row.transactionId}</p>
          <p className="font-mono text-xs text-muted-foreground">Order #{row.orderId.slice(-8)}</p>
        </div>
      ),
    },
    {
      id: "parties",
      header: "Buyer / Seller",
      cell: (row) => (
        <div className="text-xs">
          <p>Buyer: {row.buyer?.name ?? "—"}</p>
          <p className="text-muted-foreground">Seller: {row.seller?.name ?? "—"}</p>
        </div>
      ),
    },
    {
      id: "amount",
      header: "Amount",
      cell: (row) => <span className="font-medium tabular-nums">{formatBDT(row.amount)}</span>,
    },
    {
      id: "method",
      header: "Method",
      cell: (row) => <span className="capitalize">{row.method}</span>,
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      id: "date",
      header: "Date",
      cell: (row) => <span className="text-sm text-muted-foreground">{formatDate(row.createdAt)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Transactions"
        description="Monitor verified payment records and net platform revenue."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Net Revenue (Paid - Refunded)"
          value={formatBDT(netRevenue)}
          icon={<CreditCard className="size-4" />}
          loading={query.isLoading}
        />
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row._id}
        loading={query.isLoading}
        error={query.isError ? query.error.message : null}
        onRetry={() => void query.refetch()}
        emptyTitle="No transactions yet"
        emptyDescription="Verified payment transactions will appear here."
        filters={
          <select
            aria-label="Filter by payment status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
          >
            <option value="">All statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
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
