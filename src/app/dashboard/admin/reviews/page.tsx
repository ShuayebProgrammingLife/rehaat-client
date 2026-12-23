"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { apiFetch, useApiMutation, useApiQuery } from "@/lib/api-client";
import { formatDate } from "@/lib/format";

type AdminReviewRow = {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer?: { name: string; email: string };
  seller?: { name: string };
  listing?: { title: string };
};

export default function AdminReviewsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [removeTarget, setRemoveTarget] = useState<AdminReviewRow | null>(null);

  const query = useApiQuery<AdminReviewRow[]>(
    ["admin-reviews", page],
    `/api/v1/admin/reviews?page=${page}&limit=10`,
  );

  const removeMutation = useApiMutation(
    (id: string) => apiFetch(`/api/v1/admin/reviews/${encodeURIComponent(id)}`, { method: "DELETE" }),
    {
      onSuccess: () => {
        toast.success("Review removed");
        setRemoveTarget(null);
        void queryClient.invalidateQueries({ queryKey: ["admin-reviews"] });
      },
      onError: (err) => toast.error(err.message),
    },
  );

  const rows = query.data?.data ?? [];
  const meta = query.data?.meta;

  const columns: DataTableColumn<AdminReviewRow>[] = [
    {
      id: "review",
      header: "Review",
      cell: (row) => (
        <div className="max-w-md space-y-1">
          <div className="flex items-center gap-1 text-amber-500">
            <Star className="size-3.5 fill-amber-500" aria-hidden="true" />
            <span className="text-sm font-semibold text-foreground">{row.rating}/5</span>
            <span className="text-xs text-muted-foreground">· {row.listing?.title ?? "Listing"}</span>
          </div>
          <p className="line-clamp-2 text-sm">{row.comment}</p>
        </div>
      ),
    },
    {
      id: "reviewer",
      header: "Reviewer / Seller",
      cell: (row) => (
        <div className="text-xs">
          <p>By: {row.reviewer?.name ?? "—"}</p>
          <p className="text-muted-foreground">Seller: {row.seller?.name ?? "—"}</p>
        </div>
      ),
    },
    {
      id: "date",
      header: "Date",
      cell: (row) => <span className="text-sm text-muted-foreground">{formatDate(row.createdAt)}</span>,
    },
    {
      id: "actions",
      header: "Actions",
      cell: (row) => (
        <Button size="sm" variant="destructive" onClick={() => setRemoveTarget(row)}>
          Remove
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Reviews"
        description="Monitor buyer feedback and remove abusive or fraudulent reviews."
      />

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row._id}
        loading={query.isLoading}
        error={query.isError ? query.error.message : null}
        onRetry={() => void query.refetch()}
        emptyTitle="No reviews yet"
        emptyDescription="Buyer reviews across the marketplace will appear here."
        page={meta?.page}
        totalPages={meta?.totalPages}
        total={meta?.total}
        onPageChange={setPage}
      />

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
        title="Remove review?"
        description="This review will be permanently deleted from the listing and seller rating."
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
