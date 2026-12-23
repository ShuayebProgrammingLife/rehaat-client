"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ImageUploader } from "@/components/shared/image-uploader";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { apiFetch, useApiMutation, useApiQuery } from "@/lib/api-client";

type AdminCategoryRow = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  isActive: boolean;
  listingCount: number;
};

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const query = useApiQuery<AdminCategoryRow[]>(["admin-categories"], "/api/v1/admin/categories");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategoryRow | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminCategoryRow | null>(null);

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
  };

  function openCreate() {
    setEditing(null);
    setName("");
    setDescription("");
    setImages([]);
    setIsActive(true);
    setDialogOpen(true);
  }

  function openEdit(cat: AdminCategoryRow) {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description ?? "");
    setImages(cat.image ? [cat.image] : []);
    setIsActive(cat.isActive);
    setDialogOpen(true);
  }

  const saveMutation = useApiMutation(
    (payload: { name: string; description: string; image: string; isActive: boolean }) =>
      editing
        ? apiFetch(`/api/v1/admin/categories/${encodeURIComponent(editing._id)}`, {
            method: "PATCH",
            body: payload,
          })
        : apiFetch("/api/v1/admin/categories", {
            method: "POST",
            body: payload,
          }),
    {
      onSuccess: () => {
        toast.success(editing ? "Category updated" : "Category created");
        setDialogOpen(false);
        invalidate();
      },
      onError: (err) => toast.error(err.message),
    },
  );

  const deleteMutation = useApiMutation(
    (id: string) => apiFetch(`/api/v1/admin/categories/${encodeURIComponent(id)}`, { method: "DELETE" }),
    {
      onSuccess: () => {
        toast.success("Category deleted");
        setDeleteTarget(null);
        invalidate();
      },
      onError: (err) => toast.error(err.message),
    },
  );

  const rows = query.data?.data ?? [];

  const columns: DataTableColumn<AdminCategoryRow>[] = [
    {
      id: "name",
      header: "Category",
      cell: (row) => (
        <div>
          <p className="font-medium">{row.name}</p>
          <p className="text-xs text-muted-foreground">{row.description || "No description"}</p>
        </div>
      ),
    },
    {
      id: "count",
      header: "Listings",
      cell: (row) => <span className="tabular-nums">{row.listingCount}</span>,
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.isActive ? "active" : "rejected"} label={row.isActive ? "Active" : "Inactive"} />,
    },
    {
      id: "actions",
      header: "Actions",
      cell: (row) => {
        const hasListings = row.listingCount > 0;
        const deleteBtn = (
          <Button
            size="sm"
            variant="destructive"
            disabled={hasListings}
            onClick={() => setDeleteTarget(row)}
          >
            Delete
          </Button>
        );
        return (
          <div className="flex flex-wrap justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
              Edit
            </Button>
            {hasListings ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span tabIndex={0}>{deleteBtn}</span>
                </TooltipTrigger>
                <TooltipContent>
                  Cannot delete a category with {row.listingCount} listing(s) attached.
                </TooltipContent>
              </Tooltip>
            ) : (
              deleteBtn
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Categories"
        description="Create, edit, activate, or remove product categories."
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            Add Category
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
        emptyTitle="No categories yet"
        emptyDescription="Create your first product category."
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Category" : "New Category"}</DialogTitle>
            <DialogDescription>Manage category name, description, image, and visibility.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label htmlFor="cat-name" className="mb-1 block text-sm font-medium">Name</label>
              <Input id="cat-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label htmlFor="cat-desc" className="mb-1 block text-sm font-medium">Description</label>
              <Textarea id="cat-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <ImageUploader
              value={images}
              onChange={setImages}
              purpose="listing"
              max={1}
              label="Category image (optional)"
              onUploadingChange={setUploading}
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              Active on marketplace
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button
              disabled={saveMutation.isPending || uploading || name.trim().length < 2}
              onClick={() =>
                saveMutation.mutate({
                  name: name.trim(),
                  description: description.trim(),
                  image: images[0] ?? "",
                  isActive,
                })
              }
            >
              {saveMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete category?"
        description={`"${deleteTarget?.name ?? "This category"}" will be permanently deleted.`}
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
