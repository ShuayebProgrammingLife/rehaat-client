"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, useApiMutation, useApiQuery } from "@/lib/api-client";
import { formatDate } from "@/lib/format";

type ApplicationRow = {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  createdAt: string;
  applicant?: {
    _id: string;
    name: string;
    email: string;
    isBanned?: boolean;
    role?: string;
    sellerStatus?: string;
  };
};

type TabStatus = "pending" | "approved" | "rejected";

export default function AdminSellersPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<TabStatus>("pending");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ApplicationRow | null>(null);
  const [rejectTarget, setRejectTarget] = useState<ApplicationRow | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectError, setRejectError] = useState<string | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<ApplicationRow | null>(null);

  const params = new URLSearchParams({ status: tab, page: String(page), limit: "10" });
  if (q.trim()) params.set("q", q.trim());

  const query = useApiQuery<ApplicationRow[]>(
    ["admin-seller-applications", tab, q, page],
    `/api/v1/admin/seller-applications?${params.toString()}`,
  );

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-seller-applications"] });
  };

  const approveMutation = useApiMutation(
    (id: string) =>
      apiFetch(`/api/v1/admin/seller-applications/${encodeURIComponent(id)}/approve`, {
        method: "PATCH",
      }),
    {
      onSuccess: () => {
        toast.success("Seller application approved");
        setSelected(null);
        invalidate();
      },
      onError: (err) => toast.error(err.message),
    },
  );

  const rejectMutation = useApiMutation(
    ({ id, reason }: { id: string; reason: string }) =>
      apiFetch(`/api/v1/admin/seller-applications/${encodeURIComponent(id)}/reject`, {
        method: "PATCH",
        body: { reason },
      }),
    {
      onSuccess: () => {
        toast.success("Seller application rejected");
        setRejectTarget(null);
        setRejectReason("");
        setRejectError(null);
        setSelected(null);
        invalidate();
      },
      onError: (err) => toast.error(err.message),
    },
  );

  const suspendMutation = useApiMutation(
    ({ userId, ban }: { userId: string; ban: boolean }) =>
      apiFetch(`/api/v1/admin/users/${encodeURIComponent(userId)}/${ban ? "ban" : "unban"}`, {
        method: "PATCH",
      }),
    {
      onSuccess: (_data, vars) => {
        toast.success(vars.ban ? "Seller suspended" : "Seller unsuspended");
        setSuspendTarget(null);
        setSelected(null);
        invalidate();
      },
      onError: (err) => toast.error(err.message),
    },
  );

  const columns: DataTableColumn<ApplicationRow>[] = [
    {
      id: "business",
      header: "Business",
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{row.businessName}</p>
          <p className="truncate text-xs text-muted-foreground">
            {row.applicant?.name ?? "Unknown"} · {row.applicant?.email ?? "—"}
          </p>
        </div>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={row.status} />
          {row.applicant?.isBanned && <StatusBadge status="banned" />}
        </div>
      ),
    },
    {
      id: "submitted",
      header: "Submitted",
      cell: (row) => <span className="text-sm text-muted-foreground">{formatDate(row.createdAt)}</span>,
    },
    {
      id: "actions",
      header: "Actions",
      cell: (row) => (
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => setSelected(row)}>
            Review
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
        title="Manage Sellers"
        description="Review seller applications, verify documents, and manage approved sellers."
      />

      <Tabs
        value={tab}
        onValueChange={(value) => {
          setTab(value as TabStatus);
          setPage(1);
        }}
      >
        <TabsList>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="mt-4">
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={(row) => row._id}
            loading={query.isLoading}
            error={query.isError ? query.error.message : null}
            onRetry={() => void query.refetch()}
            emptyTitle={`No ${tab} applications`}
            emptyDescription={`Seller applications with status "${tab}" will appear here.`}
            searchValue={q}
            onSearchChange={(value) => {
              setQ(value);
              setPage(1);
            }}
            searchPlaceholder="Search by business, name, or email"
            page={meta?.page}
            totalPages={meta?.totalPages}
            total={meta?.total}
            onPageChange={setPage}
          />
        </TabsContent>
      </Tabs>

      {/* Detail drawer */}
      <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
          {selected && (
            <>
              <SheetHeader>
                <SheetTitle>{selected.businessName}</SheetTitle>
                <SheetDescription>
                  Applicant: {selected.applicant?.name ?? "Unknown"} ({selected.applicant?.email ?? "—"})
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-5 px-4 pb-6">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={selected.status} />
                  {selected.applicant?.isBanned && <StatusBadge status="banned" />}
                </div>

                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Business description</h3>
                  <p className="mt-1 whitespace-pre-line text-sm">{selected.businessDescription}</p>
                </div>

                {selected.rejectionReason && (
                  <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
                    <p className="font-medium">Rejection reason</p>
                    <p className="mt-0.5">{selected.rejectionReason}</p>
                  </div>
                )}

                <div>
                  <h3 className="mb-2 text-sm font-medium text-muted-foreground">Verification document</h3>
                  <a
                    href={selected.nidOrDocument}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block overflow-hidden rounded-xl border bg-muted"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selected.nidOrDocument}
                      alt={`Document for ${selected.businessName}`}
                      className="max-h-72 w-full object-contain"
                    />
                  </a>
                </div>

                <div className="flex flex-wrap gap-2 border-t pt-4">
                  {selected.status === "pending" && (
                    <>
                      <Button
                        disabled={approveMutation.isPending}
                        onClick={() => approveMutation.mutate(selected._id)}
                      >
                        {approveMutation.isPending ? "Approving..." : "Approve"}
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => {
                          setRejectTarget(selected);
                          setRejectReason("");
                          setRejectError(null);
                        }}
                      >
                        Reject
                      </Button>
                    </>
                  )}
                  {selected.applicant && (
                    <Button
                      variant="outline"
                      onClick={() => setSuspendTarget(selected)}
                    >
                      {selected.applicant.isBanned ? "Unsuspend" : "Suspend"}
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Reject dialog requiring a reason */}
      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setRejectTarget(null);
            setRejectError(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject seller application</DialogTitle>
            <DialogDescription>
              Provide a clear reason for rejecting &ldquo;{rejectTarget?.businessName}&rdquo;. The applicant will see this message.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => {
                setRejectReason(e.target.value);
                if (rejectError) setRejectError(null);
              }}
              placeholder="e.g. Verification document is unreadable."
            />
            {rejectError && (
              <p role="alert" className="text-sm text-destructive">
                {rejectError}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={rejectMutation.isPending}
              onClick={() => {
                const reason = rejectReason.trim();
                if (reason.length < 3) {
                  setRejectError("Please enter a reason (at least 3 characters).");
                  return;
                }
                if (rejectTarget) {
                  rejectMutation.mutate({ id: rejectTarget._id, reason });
                }
              }}
            >
              {rejectMutation.isPending ? "Rejecting..." : "Confirm Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Suspend/Unsuspend confirmation */}
      <ConfirmDialog
        open={Boolean(suspendTarget)}
        onOpenChange={(open) => !open && setSuspendTarget(null)}
        title={
          suspendTarget?.applicant?.isBanned ? "Unsuspend seller?" : "Suspend seller?"
        }
        description={
          suspendTarget?.applicant?.isBanned
            ? `Restore access for ${suspendTarget.applicant.name}.`
            : `This will ban ${suspendTarget?.applicant?.name ?? "this seller"} from logging in and using protected APIs.`
        }
        confirmLabel={suspendTarget?.applicant?.isBanned ? "Unsuspend" : "Suspend"}
        destructive={!suspendTarget?.applicant?.isBanned}
        loading={suspendMutation.isPending}
        onConfirm={() => {
          if (!suspendTarget?.applicant) return;
          suspendMutation.mutate({
            userId: suspendTarget.applicant._id,
            ban: !suspendTarget.applicant.isBanned,
          });
        }}
      />
    </div>
  );
}
