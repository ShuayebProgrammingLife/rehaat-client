"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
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
import { apiFetch } from "@/lib/api-client";

export type OrderActionTarget = {
  _id: string;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
  paymentStatus: "unpaid" | "paid" | "failed" | "refunded";
  refundRequest?: { status: string };
};

type Props = {
  order: OrderActionTarget;
  actor: "buyer" | "seller";
  hasReview?: boolean;
  onUpdated?: () => void;
};

export function OrderActions({ order, actor, hasReview = false, onUpdated }: Props) {
  const [busy, setBusy] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundReason, setRefundReason] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const canCancel = actor === "buyer" && order.status === "pending" && order.paymentStatus !== "paid";
  const canShip = actor === "seller" && order.status === "confirmed";
  const canDeliver = actor === "buyer" && order.status === "shipped";
  const canRequestRefund =
    actor === "buyer" &&
    order.paymentStatus === "paid" &&
    ["confirmed", "shipped", "delivered"].includes(order.status) &&
    !order.refundRequest;
  const canReview = actor === "buyer" && order.status === "delivered" && !hasReview;

  async function runAction(path: string, method: "PATCH" | "POST", body?: Record<string, unknown>, successMsg?: string) {
    setBusy(true);
    try {
      await apiFetch(path, { method, body });
      if (successMsg) toast.success(successMsg);
      onUpdated?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canShip && (
        <Button
          size="sm"
          disabled={busy}
          onClick={() =>
            void runAction(`/api/v1/orders/${encodeURIComponent(order._id)}/ship`, "PATCH", undefined, "Order marked as shipped")
          }
        >
          Mark as Shipped
        </Button>
      )}

      {canDeliver && (
        <Button
          size="sm"
          disabled={busy}
          onClick={() =>
            void runAction(`/api/v1/orders/${encodeURIComponent(order._id)}/deliver`, "PATCH", undefined, "Order marked as delivered")
          }
        >
          Mark as Delivered
        </Button>
      )}

      {canCancel && (
        <ConfirmDialog
          open={cancelOpen}
          onOpenChange={setCancelOpen}
          trigger={
            <Button size="sm" variant="destructive" disabled={busy}>
              Cancel
            </Button>
          }
          title="Cancel order?"
          description="This will cancel your pending order and release the listing reservation."
          confirmLabel="Cancel Order"
          destructive
          loading={busy}
          onConfirm={async () => {
            await runAction(`/api/v1/orders/${encodeURIComponent(order._id)}/cancel`, "PATCH", undefined, "Order cancelled");
            setCancelOpen(false);
          }}
        />
      )}

      {canRequestRefund && (
        <>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => setRefundOpen(true)}>
            Request Refund
          </Button>
          <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request a refund</DialogTitle>
                <DialogDescription>
                  Explain why you are requesting a refund. An administrator will review your request.
                </DialogDescription>
              </DialogHeader>
              <Textarea
                rows={3}
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="Describe the issue (at least 5 characters)"
              />
              <DialogFooter>
                <Button variant="outline" onClick={() => setRefundOpen(false)}>
                  Cancel
                </Button>
                <Button
                  disabled={busy || refundReason.trim().length < 5}
                  onClick={async () => {
                    await runAction(
                      `/api/v1/orders/${encodeURIComponent(order._id)}/refund-request`,
                      "POST",
                      { reason: refundReason.trim() },
                      "Refund request submitted",
                    );
                    setRefundOpen(false);
                    setRefundReason("");
                  }}
                >
                  Submit Request
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}

      {canReview && (
        <>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => setReviewOpen(true)}>
            Leave a Review
          </Button>
          <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Leave a review</DialogTitle>
                <DialogDescription>
                  Rate your experience with the seller for this delivered order.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`${star} star${star > 1 ? "s" : ""}`}
                      aria-checked={rating === star}
                      role="radio"
                      className="rounded p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Star
                        className={`size-6 ${star <= rating ? "fill-amber-500 text-amber-500" : "text-border"}`}
                      />
                    </button>
                  ))}
                </div>
                <Textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your feedback (at least 5 characters)"
                />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setReviewOpen(false)}>
                  Cancel
                </Button>
                <Button
                  disabled={busy || comment.trim().length < 5}
                  onClick={async () => {
                    await runAction(
                      "/api/v1/reviews",
                      "POST",
                      { orderId: order._id, rating, comment: comment.trim() },
                      "Review submitted",
                    );
                    setReviewOpen(false);
                    setComment("");
                  }}
                >
                  Submit Review
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
