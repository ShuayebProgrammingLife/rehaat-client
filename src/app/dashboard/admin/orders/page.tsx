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
import { Input } from "@/components/ui/input";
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
import { formatBDT, formatDate } from "@/lib/format";

type AdminOrderRow = {
  _id: string;
  amount: number;
  status: string;
  paymentStatus: string;
  snapshot: { title: string; categoryName: string };
  shippingAddress: { fullName: string; phone: string; address: string; city: string };
  buyer?: { name: string; email: string };
  seller?: { name: string; email: string };
  refundRequest?: { reason: string; status: string; requestedAt: string; rejectionReason?: string };
  createdAt: string;
};

export default function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"all" | "refunds">("all");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminOrderRow | null>(null);
  const [approveTarget, setApproveTarget] = useState<AdminOrderRow | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminOrderRow | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (q.trim()) params.set("q", q.trim());
  if (status) params.set("status", status);
  if (paymentStatus) params.set("paymentStatus", paymentStatus);
  if (from) params.set("from", from);
  if (to) params.set("to", to);

  const ordersQuery = useApiQuery<AdminOrderRow[]>(
    ["admin-orders", q, status, paymentStatus, from, to, page],
    `/api/v1/admin/orders?${params.toString()}`,
    { enabled: tab === "all" },
  );

  const refundsQuery = useApiQuery<AdminOrderRow[]>(
    ["admin-refund-requests", page],
    `/api/v1/admin/refund-requests?page=${page}&limit=10`,
    { enabled: tab === "refunds" },
  );

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-refund-requests"] });
  };

  const approveRefund = useApiMutation(
    (id: string) => apiFetch(`/api/v1/admin/orders/${encodeURIComponent(id)}/refund`, { method: "PATCH" }),
    {
      onSuccess: () => {
        toast.success("Refund approved");
        setApproveTarget(null);
        setSelected(null);
        invalidate();
      },
      onError: (err) => toast.error(err.message),
    },
  );

  const rejectRefund = useApiMutation(
    ({ id, reason }: { id: string; reason: string }) =>
      apiFetch(`/api/v1/admin/orders/${encodeURIComponent(id)}/refund-reject`, {
        method: "PATCH",
        body: { reason },
      }),
    {
      onSuccess: () => {
        toast.success("Refund request rejected");
        setRejectTarget(null);
        setRejectReason("");
        setSelected(null);
        invalidate();
      },
      onError: (err) => toast.error(err.message),
    },
  );

  const activeQuery = tab === "all" ? ordersQuery : refundsQuery;
  const rows = activeQuery.data?.data ?? [];
  const meta = activeQuery.data?.meta;

  const columns: DataTableColumn<AdminOrderRow>[] = [
    {
      id: "order",
      header: "Order",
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
      id: "status",
      header: "Status",
      cell: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge status={row.paymentStatus} />
          <StatusBadge status={row.status} />
        </div>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: (row) => (
        <div className="flex flex-wrap justify-end gap-2">
          <Button size="sm" variant="outline" onClick={() => setSelected(row)}>
            Details
          </Button>
          {row.refundRequest?.status === "pending" && (
            <>
              <Button size="sm" onClick={() => setApproveTarget(row)}>Approve Refund</Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  setRejectTarget(row);
                  setRejectReason("");
                }}
              >
                Reject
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
        title="Manage Orders"
        description="Search platform orders, inspect details, and review refund requests."
      />

      <Tabs
        value={tab}
        onValueChange={(v) => {
          setTab(v as "all" | "refunds");
          setPage(1);
        }}
      >
        <TabsList>
          <TabsTrigger value="all">All Orders</TabsTrigger>
          <TabsTrigger value="refunds">Refund Requests</TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="mt-4">
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={(row) => row._id}
            loading={activeQuery.isLoading}
            error={activeQuery.isError ? activeQuery.error.message : null}
            onRetry={() => void activeQuery.refetch()}
            emptyTitle={tab === "refunds" ? "No pending refund requests" : "No orders found"}
            emptyDescription="Matching orders will appear here."
            searchValue={tab === "all" ? q : undefined}
            onSearchChange={
              tab === "all"
                ? (v) => {
                    setQ(v);
                    setPage(1);
                  }
                : undefined
            }
            searchPlaceholder="Search by order ID, buyer, seller, or title"
            filters={
              tab === "all" ? (
                <div className="flex flex-wrap gap-2">
                  <select
                    aria-label="Filter by order status"
                    value={status}
                    onChange={(e) => {
                      setStatus(e.target.value);
                      setPage(1);
                    }}
                    className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
                  >
                    <option value="">All order statuses</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="refunded">Refunded</option>
                  </select>
                  <select
                    aria-label="Filter by payment status"
                    value={paymentStatus}
                    onChange={(e) => {
                      setPaymentStatus(e.target.value);
                      setPage(1);
                    }}
                    className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
                  >
                    <option value="">All payments</option>
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                    <option value="failed">Failed</option>
                    <option value="refunded">Refunded</option>
                  </select>
                  <Input
                    type="date"
                    aria-label="From date"
                    value={from}
                    onChange={(e) => {
                      setFrom(e.target.value);
                      setPage(1);
                    }}
                    className="h-10 w-36 bg-card"
                  />
                  <Input
                    type="date"
                    aria-label="To date"
                    value={to}
                    onChange={(e) => {
                      setTo(e.target.value);
                      setPage(1);
                    }}
                    className="h-10 w-36 bg-card"
                  />
                </div>
              ) : undefined
            }
            page={meta?.page}
            totalPages={meta?.totalPages}
            total={meta?.total}
            onPageChange={setPage}
          />
        </TabsContent>
      </Tabs>

      <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
          {selected && (
            <>
              <SheetHeader>
                <SheetTitle>Order #{selected._id.slice(-8)}</SheetTitle>
                <SheetDescription>{selected.snapshot.title}</SheetDescription>
              </SheetHeader>
              <div className="space-y-4 px-4 pb-6 text-sm">
                <div className="flex gap-2">
                  <StatusBadge status={selected.paymentStatus} />
                  <StatusBadge status={selected.status} />
                </div>
                <p className="font-semibold tabular-nums">Amount: {formatBDT(selected.amount)}</p>
                <div className="rounded-lg border p-3">
                  <p className="font-medium">Shipping</p>
                  <p>{selected.shippingAddress.fullName} · {selected.shippingAddress.phone}</p>
                  <p className="text-muted-foreground">
                    {selected.shippingAddress.address}, {selected.shippingAddress.city}
                  </p>
                </div>
                {selected.refundRequest && (
                  <div className="rounded-lg border bg-muted/40 p-3">
                    <p className="font-medium">Refund Request ({selected.refundRequest.status})</p>
                    <p className="mt-1 text-muted-foreground">{selected.refundRequest.reason}</p>
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={Boolean(approveTarget)}
        onOpenChange={(open) => !open && setApproveTarget(null)}
        title="Approve refund?"
        description={`Mark order #${approveTarget?._id.slice(-8) ?? ""} as refunded and restore the listing to approved.`}
        confirmLabel="Approve Refund"
        loading={approveRefund.isPending}
        onConfirm={() => {
          if (approveTarget) approveRefund.mutate(approveTarget._id);
        }}
      />

      <Dialog open={Boolean(rejectTarget)} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject refund request</DialogTitle>
            <DialogDescription>Provide a clear reason for rejecting this refund request.</DialogDescription>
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
              disabled={rejectRefund.isPending || rejectReason.trim().length < 3}
              onClick={() => {
                if (rejectTarget) rejectRefund.mutate({ id: rejectTarget._id, reason: rejectReason.trim() });
              }}
            >
              Confirm Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
