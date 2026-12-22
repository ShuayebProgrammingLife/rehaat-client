import {
  BadgeCheck,
  ClipboardList,
  CreditCard,
  Heart,
  LayoutDashboard,
  MessageSquare,
  Package,
  PlusSquare,
  Receipt,
  ShoppingBag,
  Star,
  Store,
  Tags,
  User,
  Users,
} from "lucide-react";
import type { DashboardIconName } from "@/lib/dashboard-nav";

const ICONS = {
  "layout-dashboard": LayoutDashboard,
  "shopping-bag": ShoppingBag,
  star: Star,
  heart: Heart,
  store: Store,
  user: User,
  package: Package,
  "plus-square": PlusSquare,
  receipt: Receipt,
  users: Users,
  "badge-check": BadgeCheck,
  tags: Tags,
  "clipboard-list": ClipboardList,
  "credit-card": CreditCard,
  "message-square": MessageSquare,
} as const;

export function SidebarIcon({
  name,
  className = "size-4 shrink-0",
}: {
  name: DashboardIconName;
  className?: string;
}) {
  const Icon = ICONS[name];
  return <Icon className={className} aria-hidden="true" />;
}
