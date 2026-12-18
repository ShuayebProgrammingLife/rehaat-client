export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
] as const;

export function accountLinks(role?: string | null) {
  if (role === "admin") {
    return [{ href: "/dashboard/admin", label: "Dashboard" }];
  }
  if (role === "seller") {
    return [
      { href: "/dashboard/seller", label: "Dashboard" },
      { href: "/dashboard/seller/listings", label: "My Listings" },
      { href: "/dashboard/seller/purchases", label: "My Orders" },
      { href: "/dashboard/seller/profile", label: "Profile Settings" },
    ];
  }
  return [
    { href: "/dashboard/user", label: "Dashboard" },
    { href: "/dashboard/user/orders", label: "My Orders" },
    { href: "/dashboard/user/profile", label: "Profile Settings" },
  ];
}