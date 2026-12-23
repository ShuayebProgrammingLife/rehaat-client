"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { apiFetch, useApiMutation, useApiQuery } from "@/lib/api-client";
import { formatDate } from "@/lib/format";

type UserRow = {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "seller" | "user";
  sellerStatus?: "pending" | "approved" | "rejected";
  isBanned?: boolean;
  createdAt: string;
};

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [banTarget, setBanTarget] = useState<UserRow | null>(null);
  const [promoteTarget, setPromoteTarget] = useState<UserRow | null>(null);

  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (q.trim()) params.set("q", q.trim());
  if (role) params.set("role", role);

  const query = useApiQuery<UserRow[]>(
    ["admin-users", q, role, page],
    `/api/v1/admin/users?${params.toString()}`,
  );

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-users"] });
  };

  const banMutation = useApiMutation(
    ({ id, ban }: { id: string; ban: boolean }) =>
      apiFetch(`/api/v1/admin/users/${encodeURIComponent(id)}/${ban ? "ban" : "unban"}`, {
        method: "PATCH",
      }),
    {
      onSuccess: (_data, vars) => {
        toast.success(vars.ban ? "User banned" : "User unbanned");
        setBanTarget(null);
        invalidate();
      },
      onError: (err) => toast.error(err.message),
    },
  );

  const promoteMutation = useApiMutation(
    (id: string) =>
      apiFetch(`/api/v1/admin/users/${encodeURIComponent(id)}/promote-seller`, {
        method: "PATCH",
      }),
    {
      onSuccess: () => {
        toast.success("User promoted to verified seller");
        setPromoteTarget(null);
        invalidate();
      },
      onError: (err) => toast.error(err.message),
    },
  );

  const columns: DataTableColumn<UserRow>[] = [
    {
      id: "user",
      header: "User",
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{row.name}</p>
          <p className="truncate text-xs text-muted-foreground">{row.email}</p>
        </div>
      ),
    },
    {
      id: "role",
      header: "Role",
      cell: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={row.role} />
          {row.role === "seller" && row.sellerStatus && (
            <StatusBadge status={row.sellerStatus} />
          )}
          {row.isBanned && <StatusBadge status="banned" />}
        </div>
      ),
    },
    {
      id: "joined",
      header: "Joined",
      cell: (row) => <span className="text-sm text-muted-foreground">{formatDate(row.createdAt)}</span>,
    },
    {
      id: "actions",
      header: "Actions",
      cell: (row) =>
        row.role === "admin" ? (
          <span className="text-xs text-muted-foreground">Protected</span>
        ) : (
          <div className="flex flex-wrap justify-end gap-2">
            {row.role === "user" && (
              <Button variant="outline" size="sm" onClick={() => setPromoteTarget(row)}>
                Promote to Seller
              </Button>
            )}
            <Button
              variant={row.isBanned ? "outline" : "destructive"}
              size="sm"
              onClick={() => setBanTarget(row)}
            >
              {row.isBanned ? "Unban" : "Ban"}
            </Button>
          </div>
        ),
    },
  ];

  const rows = query.data?.data ?? [];
  const meta = query.data?.meta;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Users"
        description="Search accounts, ban or unban users, and promote buyers to verified sellers."
      />

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row._id}
        loading={query.isLoading}
        error={query.isError ? query.error.message : null}
        onRetry={() => void query.refetch()}
        emptyTitle="No users found"
        emptyDescription="Try a different search term or role filter."
        searchValue={q}
        onSearchChange={(value) => {
          setQ(value);
          setPage(1);
        }}
        searchPlaceholder="Search by name or email"
        filters={
          <select
            aria-label="Filter by role"
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
          >
            <option value="">All roles</option>
            <option value="user">Buyer</option>
            <option value="seller">Seller</option>
            <option value="admin">Admin</option>
          </select>
        }
        page={meta?.page}
        totalPages={meta?.totalPages}
        total={meta?.total}
        onPageChange={setPage}
      />

      <ConfirmDialog
        open={Boolean(banTarget)}
        onOpenChange={(open) => !open && setBanTarget(null)}
        title={banTarget?.isBanned ? "Unban user?" : "Ban user?"}
        description={
          banTarget?.isBanned
            ? `Restore login and API access for ${banTarget.name}.`
            : `This will prevent ${banTarget?.name ?? "this user"} from logging in and accessing protected APIs.`
        }
        confirmLabel={banTarget?.isBanned ? "Unban" : "Ban"}
        destructive={!banTarget?.isBanned}
        loading={banMutation.isPending}
        onConfirm={() => {
          if (!banTarget) return;
          banMutation.mutate({ id: banTarget._id, ban: !banTarget.isBanned });
        }}
      />

      <ConfirmDialog
        open={Boolean(promoteTarget)}
        onOpenChange={(open) => !open && setPromoteTarget(null)}
        title="Promote to verified seller?"
        description={`This will upgrade ${promoteTarget?.name ?? "this user"} to an approved seller and record an admin approval entry.`}
        confirmLabel="Promote"
        loading={promoteMutation.isPending}
        onConfirm={() => {
          if (!promoteTarget) return;
          promoteMutation.mutate(promoteTarget._id);
        }}
      />
    </div>
  );
}
