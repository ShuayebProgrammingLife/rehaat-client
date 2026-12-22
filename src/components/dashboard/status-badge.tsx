import { cn } from "cn";
import { Badge } from "@/components/ui/badge";

const STATUS_STYLES: Record<string, string> = {
  // Positive / completed / approved states (ReHaat green)
  approved: "border-primary/20 bg-accent text-primary",
  active: "border-primary/20 bg-accent text-primary",
  paid: "border-success/25 bg-green-100 text-green-800",
  confirmed: "border-primary/20 bg-accent text-primary",
  delivered: "border-success/25 bg-green-100 text-green-800",
  // In-progress / attention states (amber)
  pending: "border-warning/25 bg-amber-100 text-amber-900",
  unpaid: "border-warning/25 bg-amber-100 text-amber-900",
  shipped: "border-teal-600/20 bg-teal-100 text-teal-800",
  // Neutral / completed inventory states
  sold: "border-border bg-secondary text-secondary-foreground",
  refunded: "border-border bg-secondary text-secondary-foreground",
  // Negative states (destructive)
  rejected: "border-destructive/20 bg-destructive/10 text-destructive",
  cancelled: "border-destructive/20 bg-destructive/10 text-destructive",
  failed: "border-destructive/20 bg-destructive/10 text-destructive",
  banned: "border-destructive/20 bg-destructive/10 text-destructive",
  // Roles
  admin: "border-cta/25 bg-orange-100 text-cta",
  seller: "border-primary/20 bg-accent text-primary",
  user: "border-border bg-muted text-muted-foreground",
};

const STATUS_LABELS: Record<string, string> = {
  approved: "Approved",
  active: "Active",
  pending: "Pending",
  rejected: "Rejected",
  sold: "Sold",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
  unpaid: "Unpaid",
  paid: "Paid",
  failed: "Failed",
  banned: "Banned",
  admin: "Admin",
  seller: "Seller",
  user: "Buyer",
};

type StatusBadgeProps = {
  status: string;
  label?: string;
  className?: string;
};

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const key = status.toLowerCase();
  const style =
    STATUS_STYLES[key] ?? "border-border bg-muted text-muted-foreground";
  const text =
    label ??
    STATUS_LABELS[key] ??
    key.charAt(0).toUpperCase() + key.slice(1).replace(/[-_]/g, " ");

  return (
    <Badge
      variant="outline"
      className={cn("h-6 rounded-full px-2.5 text-xs font-semibold", style, className)}
    >
      {text}
    </Badge>
  );
}
