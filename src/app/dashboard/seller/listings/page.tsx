"use client";

import Link from "next/link";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { apiFetch, useApiMutation, useApiQuery } from "@/lib/api-client";
import { formatBDT, formatDate } from "@/lib/format";

type SellerListingRow = {
  _id: string;
  title: string;
  price: number;
  status: "pending" | "approved" | "rejected" | "sold";
  views: number;
  images: string[];
  rejectionReason?: string;
  createdAt: string;
};

export default function SellerListingsPage() {
  const queryClient = useQueryClient();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<SellerListingRow | null>(null);

  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) params.set("status", status);

  const query = useApiQuery<SellerListingRow[]>(
    ["seller-listings", status, page],
    `/api/v1/seller/listings?${params.toString()}`,
  );

  const deleteMutation = useApiMutation(
    (id: string) =>
      apiFetch(`/api/v1/seller/listings/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }),
    {
      onSuccess: () => {
        toast.success("Listing deleted");
        setDeleteTarget(null);
        void queryClient.invalidateQueries({ queryKey: ["seller-listings"] });
      },
      onError: (err) => toast.error(err.message),
    },
  );

  const allRows = query.data?.data ?? [];
  const term = q.trim().toLowerCase();
  const rows = term
    ? allRows.filter((row) => row.title.toLowerCase().includes(term))
    : allRows;
  const meta = query.data?.meta;

  const columns: DataTableColumn<SellerListingRow>[] = [
    {
      id: "listing",
      header: "Listing",
      cell: (row) => (
        <div className="flex items-center gap-3">
          {row.images[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={row.images[0]}
              alt={row.title}
              className="size-11 shrink-0 rounded-lg border object-cover"
            />
          ) : (
            <div className="size-11 shrink-0 rounded-lg border bg-muted" />
          )}
          <div className="min-w-0">
            <p className="truncate font-medium">{row.title}</p>
            {row.status === "rejected" && row.rejectionReason && (
              <p className="line-clamp-1 text-xs text-destructive">
                Reason: {row.rejectionReason}
              </p>
            )}
          </div>
        </div>
      ),
    },
    {
      id: "price",
      header: "Price",
      cell: (row) => <span className="font-medium tabular-nums">{formatBDT(row.price)}</span>,
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      id: "views",
      header: "Views",
      cell: (row) => <span className="tabular-nums text-muted-foreground">{row.views}</span>,
    },
    {
      id: "created",
      header: "Created",
      cell: (row) => <span className="text-sm text-muted-foreground">{formatDate(row.createdAt)}</span>,
    },
    {
      id: "actions",
      header: "Actions",
      cell: (row) => (
        <div className="flex flex-wrap justify-end gap-2">
          {row.status !== "sold" && (
            <>
              <Button asChild variant="outline" size="sm">
                <Link href={`/dashboard/seller/listings/${row._id}/edit`}>Edit</Link>
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeleteTarget(row)}
              >
                Delete
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Listings"
        description="Manage your active, pending, rejected, and sold listings."
        actions={
          <Button asChild>
            <Link href="/dashboard/seller/listings/create">
              <Plus className="size-4" aria-hidden="true" />
              Create Listing
            </Link>
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row._id}
        loading={query.isLoading}
        error={query.isError ? query.error.message : null}
        onRetry={() => void query.refetch()}
        emptyTitle="No listings yet"
        emptyDescription="Create your first listing to submit it for administrator approval."
        emptyAction={
          <Button asChild>
            <Link href="/dashboard/seller/listings/create">Create Listing</Link>
          </Button>
        }
        searchValue={q}
        onSearchChange={setQ}
        searchPlaceholder="Search by title"
        filters={
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="sold">Sold</option>
          </select>
        }
        page={meta?.page}
        totalPages={meta?.totalPages}
        total={meta?.total}
        onPageChange={setPage}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete listing?"
        description={`"${deleteTarget?.title ?? "This listing"}" will be removed from the marketplace. Historical orders are not affected.`}
        confirmLabel="Delete"
        destructive
        loading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget._id);
        }}
      />
    </div>
  );
}
