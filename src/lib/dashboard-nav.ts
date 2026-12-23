export type DashboardRole = "admin" | "seller" | "user";

export type DashboardIconName =
  | "layout-dashboard"
  | "shopping-bag"
  | "star"
  | "heart"
  | "store"
  | "user"
  | "package"
  | "plus-square"
  | "receipt"
  | "users"
  | "badge-check"
  | "tags"
  | "clipboard-list"
  | "credit-card"
  | "message-square";

export type DashboardNavItem = {
  href: string;
  label: string;
  icon: DashboardIconName;
  exact?: boolean;
};

export function dashboardHome(role?: string | null): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

export function safeNextPath(
  next: string | null | undefined,
  role?: string | null,
): string {
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    return next;
  }
  return dashboardHome(role);
}

export function normalizeRole(role?: string | null): DashboardRole {
  if (role === "admin") return "admin";
  if (role === "seller") return "seller";
  return "user";
}

export const ROLE_LABELS: Record<DashboardRole, string> = {
  admin: "Admin",
  seller: "Seller",
  user: "Buyer",
};

export const DASHBOARD_NAV: Record<DashboardRole, DashboardNavItem[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: "layout-dashboard", exact: true },
    { href: "/dashboard/user/orders", label: "My Orders", icon: "shopping-bag" },
    { href: "/dashboard/user/reviews", label: "My Reviews", icon: "star" },
    { href: "/dashboard/user/wishlist", label: "Wishlist", icon: "heart" },
    { href: "/dashboard/messages", label: "Messages", icon: "message-square" },
    { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: "store" },
    { href: "/dashboard/user/profile", label: "Profile", icon: "user" },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: "layout-dashboard", exact: true },
    { href: "/dashboard/seller/listings", label: "My Listings", icon: "package", exact: true },
    { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: "plus-square" },
    { href: "/dashboard/seller/sales", label: "My Sales", icon: "receipt" },
    { href: "/dashboard/seller/purchases", label: "My Purchases", icon: "shopping-bag" },
    { href: "/dashboard/messages", label: "Messages", icon: "message-square" },
    { href: "/dashboard/seller/profile", label: "Profile", icon: "user" },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: "layout-dashboard", exact: true },
    { href: "/dashboard/admin/users", label: "Users", icon: "users" },
    { href: "/dashboard/admin/sellers", label: "Sellers", icon: "badge-check" },
    { href: "/dashboard/admin/listings", label: "Listings", icon: "package" },
    { href: "/dashboard/admin/categories", label: "Categories", icon: "tags" },
    { href: "/dashboard/admin/orders", label: "Orders", icon: "clipboard-list" },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: "credit-card" },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: "message-square" },
  ],
};

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  user: "Buyer",
  seller: "Seller",
  admin: "Admin",
  orders: "Orders",
  reviews: "Reviews",
  wishlist: "Wishlist",
  "become-seller": "Become a Seller",
  profile: "Profile",
  listings: "Listings",
  create: "Create Listing",
  edit: "Edit",
  sales: "My Sales",
  purchases: "My Purchases",
  users: "Users",
  sellers: "Sellers",
  categories: "Categories",
  transactions: "Transactions",
};

export function formatBreadcrumbLabel(segment: string): string {
  if (SEGMENT_LABELS[segment]) return SEGMENT_LABELS[segment];
  if (segment.length > 16) return "Details";
  return segment
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
