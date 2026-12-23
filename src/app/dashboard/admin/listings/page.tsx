"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, useApiMutation, useApiQuery } from "@/lib/api-client";
import { formatBDT, formatDate } from "@/lib/format";

type AdminListingRow = {
  _id: string;
  title: string;
  price: number;
  status: "pending" | "approved" | "rejected" | "sold";
  isFeatured: boolean;
  images: string[];
  createdAt: string;
  category?: { name: string };
  seller?: { name: string; email: string };
};

export default function AdminListingsPage() {
  const queryClient = useQueryClient();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [rejectTarget, setRejectTarget] = useState<AdminListingRow | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [removeTarget, setRemoveTarget] = useState<AdminListingRow | null>(null);

  const params = new URLSearchParams({ page: String(page), limit: "10", sort });
  if (q.trim()) params.set("q", q.trim());
  if (status) params.set("status", status);

  const query = useApiQuery<AdminListingRow[]>(
    ["admin-listings", q, status, sort, page],
    `/api/v1/admin/listings?${params.toString()}`,
  );

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-listings"] });
  };

  const approveMutation = useApiMutation(
    (id: string) => apiFetch(`/api/v1/admin/listings/${encodeURIComponent(id)}/approve`, { method: "PATCH" }),
    {
      onSuccess: () => {
        toast.success("Listing approved");
        invalidate();
      },
      onError: (err) => toast.error(err.message),
    },
  );

  const rejectMutation = useApiMutation(
    ({ id, reason }: { id: string; reason: string }) =>
      apiFetch(`/api/v1/admin/listings/${encodeURIComponent(id)}/reject`, {
        method: "PATCH",
        body: { reason },
      }),
    {
      onSuccess: () => {
        toast.success("Listing rejected");
        setRejectTarget(null);
        setRejectReason("");
        invalidate();
      },
      onError: (err) => toast.error(err.message),
    },
  );

  const featureMutation = useApiMutation(
    ({ id, isFeatured }: { id: string; isFeatured: boolean }) =>
      apiFetch(`/api/v1/admin/listings/${encodeURIComponent(id)}/feature`, {
        method: "PATCH",
        body: { isFeatured },
      }),
    {
      onSuccess: (_d, vars) => {
        toast.success(vars.isFeatured ? "Listing featured" : "Removed from featured");
        invalidate();
      },
      onError: (err) => toast.error(err.message),
    },
  );

  const removeMutation = useApiMutation(
    (id: string) => apiFetch(`/api/v1/admin/listings/${encodeURIComponent(id)}`, { method: "DELETE" }),
    {
      onSuccess: () => {
        toast.success("Listing removed");
        setRemoveTarget(null);
        invalidate();
      },
      onError: (err) => toast.error(err.message),
    },
  );

  const rows = query.data?.data ?? [];
  const meta = query.data?.meta;

  const columns: DataTableColumn<AdminListingRow>[] = [
    {
      id: "listing",
      header: "Listing",
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{row.title}</p>
          <p className="truncate text-xs text-muted-foreground">
            {row.seller?.name ?? "Seller"} · {row.category?.name ?? "Uncategorized"} · {formatDate(row.createdAt)}
          </p>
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
      cell: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={row.status} />
          {row.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
              <Star className="size-3 fill-amber-500 text-amber-500" aria-hidden="true" />
              Featured
            </span>
          )}
        </div>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: (row) => (
        <div className="flex flex-wrap justify-end gap-1.5">
          {(row.status === "pending" || row.status === "rejected") && (
            <Button size="sm" onClick={() => approveMutation.mutate(row._id)}>
              Approve
            </Button>
          )}
          {(row.status === "pending" || row.status === "approved") && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setRejectTarget(row);
                setRejectReason("");
              }}
            >
              Reject
            </Button>
          )}
          {row.status === "approved" && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => featureMutation.mutate({ id: row._id, isFeatured: !row.isFeatured })}
            >
              {row.isFeatured ? "Unfeature" : "Feature"}
            </Button>
          )}
          <Button size="sm" variant="destructive" onClick={() => setRemoveTarget(row)}>
            Remove
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Listings"
        description="Moderate pending listings, feature approved items, or remove inappropriate posts."
      />

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row._id}
        loading={query.isLoading}
        error={query.isError ? query.error.message : null}
        onRetry={() => void query.refetch()}
        emptyTitle="No listings found"
        emptyDescription="Listings matching your search or filter will appear here."
        searchValue={q}
        onSearchChange={(v) => {
          setQ(v);
          setPage(1);
        }}
        searchPlaceholder="Search by listing title"
        filters={
          <div className="flex flex-wrap gap-2">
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
            <select
              aria-label="Sort listings"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="price_asc">Price: Low to High</option>
            </select>
          </div>
        }
        page={meta?.page}
        totalPages={meta?.totalPages}
        total={meta?.total}
        onPageChange={setPage}
      />

      <Dialog open={Boolean(rejectTarget)} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject listing</DialogTitle>
            <DialogDescription>
              Provide a reason for rejecting &ldquo;{rejectTarget?.title}&rdquo;. The seller will be notified.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Reason (at least 3 characters)"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>Cancel</Button>
            <Button
              variant="destructive"
              disabled={rejectMutation.isPending || rejectReason.trim().length < 3}
              onClick={() => {
                if (rejectTarget) rejectMutation.mutate({ id: rejectTarget._id, reason: rejectReason.trim() });
              }}
            >
              Confirm Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
        title="Remove listing?"
        description={`"${removeTarget?.title ?? "This listing"}" will be removed and the seller will be notified.`}
        confirmLabel="Remove"
        destructive
        loading={removeMutation.isPending}
        onConfirm={() => {
          if (removeTarget) removeMutation.mutate(removeTarget._id);
        }}
      />
    </div>
  );
}
