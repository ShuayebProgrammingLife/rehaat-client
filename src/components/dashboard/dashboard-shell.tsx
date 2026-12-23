"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useState } from "react";
import {
  ChevronRight,
  Home,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/logo";
import { NotificationBell } from "@/components/dashboard/notification-bell";
import { SidebarIcon } from "@/components/dashboard/sidebar-icon";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { clearCachedToken } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import {
  DASHBOARD_NAV,
  ROLE_LABELS,
  formatBreadcrumbLabel,
  normalizeRole,
  type DashboardNavItem,
} from "@/lib/dashboard-nav";
import { cn } from "cn";

export type DashboardUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string | null;
  sellerStatus?: string | null;
};

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function isNavActive(pathname: string, item: DashboardNavItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function HeaderBreadcrumbs({ pathname }: { pathname: string }) {
  const segments = pathname.split("/").filter(Boolean);
  const crumbs = segments.map((segment, index) => ({
    label: formatBreadcrumbLabel(segment),
    href: `/${segments.slice(0, index + 1).join("/")}`,
  }));

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <Fragment key={crumb.href}>
              {index > 0 && (
                <ChevronRight
                  className="size-3.5 shrink-0 opacity-60"
                  aria-hidden="true"
                />
              )}
              <li
                className={cn(
                  "min-w-0 truncate",
                  index < crumbs.length - 2 && "hidden sm:block",
                )}
              >
                {last ? (
                  <span
                    aria-current="page"
                    className="font-medium text-foreground"
                  >
                    {crumb.label}
                  </span>
                ) : (
                  <Link
                    href={crumb.href}
                    className="hover:text-primary focus-visible:outline-none focus-visible:underline"
                  >
                    {crumb.label}
                  </Link>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

function SidebarLinks({
  items,
  pathname,
  collapsed,
  onNavigate,
}: {
  items: DashboardNavItem[];
  pathname: string;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Dashboard navigation" className="flex flex-col gap-1 px-2">
      {items.map((item) => {
        const active = isNavActive(pathname, item);
        const link = (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              collapsed && "justify-center px-0",
              active
                ? "bg-accent text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <SidebarIcon name={item.icon} />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </Link>
        );

        if (collapsed) {
          return (
            <Tooltip key={item.href}>
              <TooltipTrigger asChild>{link}</TooltipTrigger>
              <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
          );
        }

        return link;
      })}
    </nav>
  );
}

export function DashboardShell({
  user,
  children,
}: {
  user: DashboardUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = normalizeRole(user.role);
  const pendingSeller = role === "seller" && user.sellerStatus !== "approved";
  const allItems = DASHBOARD_NAV[role];
  // Pending/rejected sellers only access the status page at /dashboard/seller.
  const navItems = pendingSeller ? allItems.slice(0, 1) : allItems;

  const profileHref =
    role === "admin"
      ? "/dashboard/admin"
      : role === "seller" && !pendingSeller
        ? "/dashboard/seller/profile"
        : role === "seller"
          ? "/dashboard/seller"
          : "/dashboard/user/profile";

  async function logout() {
    clearCachedToken();
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop collapsible sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r bg-card transition-[width] duration-200 lg:flex",
          collapsed ? "w-[72px]" : "w-64",
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center border-b px-4",
            collapsed ? "justify-center px-2" : "justify-between",
          )}
        >
          {collapsed ? (
            <Link
              href="/"
              aria-label="ReHaat home"
              className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <LogoMark className="size-8" />
            </Link>
          ) : (
            <Logo />
          )}
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          {!collapsed && (
            <p className="mb-2 px-5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {ROLE_LABELS[role]} Workspace
            </p>
          )}
          <SidebarLinks
            items={navItems}
            pathname={pathname}
            collapsed={collapsed}
          />
        </div>

        <div className="border-t p-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn("w-full", collapsed ? "px-0" : "justify-start gap-2")}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose className="size-4" aria-hidden="true" />
                <span>Collapse</span>
              </>
            )}
          </Button>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-card px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {/* Mobile drawer */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Open navigation menu"
                  className="size-9 lg:hidden"
                >
                  <Menu className="size-5" aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="flex w-72 flex-col gap-0 p-0"
              >
                <SheetHeader className="border-b px-4 py-4">
                  <SheetTitle>
                    <Logo />
                  </SheetTitle>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto py-4">
                  <p className="mb-2 px-5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {ROLE_LABELS[role]} Workspace
                  </p>
                  <SidebarLinks
                    items={navItems}
                    pathname={pathname}
                    collapsed={false}
                    onNavigate={() => setMobileOpen(false)}
                  />
                </div>
                <div className="border-t p-3">
                  <Button
                    asChild
                    variant="outline"
                    className="w-full justify-start gap-2"
                    onClick={() => setMobileOpen(false)}
                  >
                    <Link href="/">
                      <Home className="size-4" aria-hidden="true" />
                      Back to marketplace
                    </Link>
                  </Button>
                </div>
              </SheetContent>
            </Sheet>

            <HeaderBreadcrumbs pathname={pathname} />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <NotificationBell />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Open profile menu"
                  className="flex items-center gap-2.5 rounded-full p-1 pr-2 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Avatar className="size-8">
                    <AvatarImage src={user.image ?? undefined} alt="" />
                    <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                      {initials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-32 truncate text-sm font-medium sm:inline">
                    {user.name}
                  </span>
                  <StatusBadge
                    status={role}
                    className="hidden sm:inline-flex"
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium">{user.name}</span>
                    <StatusBadge status={role} />
                  </div>
                  <p className="truncate text-xs font-normal text-muted-foreground">
                    {user.email}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={profileHref}>Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/">Marketplace Home</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={logout}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="w-full flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
