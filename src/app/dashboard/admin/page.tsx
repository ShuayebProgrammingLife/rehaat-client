"use client";

import Link from "next/link";
import { AlertCircle, BadgeCheck, Package, ShoppingBag, Users, Wallet } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, XAxis, YAxis } from "recharts";
import { ChartCard } from "@/components/dashboard/chart-card";
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ErrorState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { useApiQuery } from "@/lib/api-client";
import { formatBDT } from "@/lib/format";

type AdminStats = {
  totalUsers: number;
  sellers: { pending: number; approved: number; rejected: number };
  listings: { approved: number; pending: number; sold: number; rejected: number };
  listingStatusDistribution: Array<{ status: string; count: number }>;
  totalOrders: number;
  totalRevenue: number;
  monthlyOrders: Array<{ month: string; orders: number }>;
  monthlyRevenue: Array<{ month: string; revenue: number }>;
  topCategories: Array<{ name: string; count: number }>;
  needsAttention: { pendingSellers: number; pendingListings: number; refundRequests: number };
  leaderboard: Array<{ _id: string; name: string; businessName?: string; listings: number; orders: number; revenue: number }>;
};

const PIE_COLORS = ["#0b5d4b", "#b45309", "#15803d", "#b91c1c"];

export default function AdminOverviewPage() {
  const query = useApiQuery<AdminStats>(["admin-stats"], "/api/v1/admin/stats");
  const stats = query.data?.data;

  const leaderColumns: DataTableColumn<AdminStats["leaderboard"][number]>[] = [
    {
      id: "seller",
      header: "Seller",
      cell: (row) => (
        <div>
          <p className="font-medium">{row.businessName || row.name}</p>
          <p className="text-xs text-muted-foreground">{row.name}</p>
        </div>
      ),
    },
    {
      id: "listings",
      header: "Listings",
      cell: (row) => <span className="tabular-nums">{row.listings}</span>,
    },
    {
      id: "orders",
      header: "Orders",
      cell: (row) => <span className="tabular-nums">{row.orders}</span>,
    },
    {
      id: "revenue",
      header: "Revenue",
      cell: (row) => <span className="font-semibold tabular-nums">{formatBDT(row.revenue)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Overview"
        description="Platform-wide statistics, revenue trends, and moderation queues."
      />

      {query.isError ? (
        <div className="space-y-3">
          <ErrorState title="Could not load admin stats" description={query.error.message} />
          <div className="flex justify-center">
            <Button variant="outline" onClick={() => void query.refetch()}>Try again</Button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              label="Total Users"
              value={stats?.totalUsers ?? 0}
              icon={<Users className="size-4" />}
              loading={query.isLoading}
            />
            <StatCard
              label="Sellers"
              value={(stats?.sellers.approved ?? 0) + (stats?.sellers.pending ?? 0)}
              hint={`${stats?.sellers.approved ?? 0} approved · ${stats?.sellers.pending ?? 0} pending`}
              icon={<BadgeCheck className="size-4" />}
              loading={query.isLoading}
            />
            <StatCard
              label="Listings"
              value={(stats?.listings.approved ?? 0) + (stats?.listings.pending ?? 0) + (stats?.listings.sold ?? 0)}
              hint={`${stats?.listings.approved ?? 0} active · ${stats?.listings.pending ?? 0} pending`}
              icon={<Package className="size-4" />}
              loading={query.isLoading}
            />
            <StatCard
              label="Total Orders"
              value={stats?.totalOrders ?? 0}
              icon={<ShoppingBag className="size-4" />}
              loading={query.isLoading}
            />
            <StatCard
              label="Total Revenue"
              value={formatBDT(stats?.totalRevenue ?? 0)}
              icon={<Wallet className="size-4" />}
              loading={query.isLoading}
            />
          </div>

          {/* Needs attention panel */}
          <section className="rounded-xl border bg-card p-5">
            <div className="mb-3 flex items-center gap-2">
              <AlertCircle className="size-5 text-warning" aria-hidden="true" />
              <h2 className="text-base font-semibold">Needs Attention</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Link
                href="/dashboard/admin/sellers"
                className="flex items-center justify-between rounded-lg border p-3 text-sm transition hover:bg-muted"
              >
                <span>Pending seller applications</span>
                <span className="font-bold tabular-nums">{stats?.needsAttention.pendingSellers ?? 0}</span>
              </Link>
              <Link
                href="/dashboard/admin/listings"
                className="flex items-center justify-between rounded-lg border p-3 text-sm transition hover:bg-muted"
              >
                <span>Pending listings</span>
                <span className="font-bold tabular-nums">{stats?.needsAttention.pendingListings ?? 0}</span>
              </Link>
              <Link
                href="/dashboard/admin/orders"
                className="flex items-center justify-between rounded-lg border p-3 text-sm transition hover:bg-muted"
              >
                <span>Pending refund requests</span>
                <span className="font-bold tabular-nums">{stats?.needsAttention.refundRequests ?? 0}</span>
              </Link>
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard
              title="Monthly Revenue"
              loading={query.isLoading}
              empty={!stats?.monthlyRevenue.some((m) => m.revenue > 0)}
              emptyMessage="No revenue recorded yet."
            >
              <ChartContainer
                config={{ revenue: { label: "Revenue (BDT)", color: "#0b5d4b" } }}
                className="h-[240px] w-full"
              >
                <LineChart data={stats?.monthlyRevenue ?? []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis tickLine={false} axisLine={false} fontSize={12} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="revenue" stroke="var(--color-revenue)" strokeWidth={2} dot={false} />
                </LineChart>
              </ChartContainer>
            </ChartCard>

            <ChartCard
              title="Monthly Orders"
              loading={query.isLoading}
              empty={!stats?.monthlyOrders.some((m) => m.orders > 0)}
              emptyMessage="No orders recorded yet."
            >
              <ChartContainer
                config={{ orders: { label: "Orders", color: "#c2410c" } }}
                className="h-[240px] w-full"
              >
                <BarChart data={stats?.monthlyOrders ?? []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis tickLine={false} axisLine={false} fontSize={12} allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="orders" fill="var(--color-orders)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </ChartCard>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard
              title="Listing Status Distribution"
              loading={query.isLoading}
              empty={!stats?.listingStatusDistribution.some((d) => d.count > 0)}
              emptyMessage="No listings yet."
            >
              <ChartContainer
                config={{ count: { label: "Listings", color: "#0b5d4b" } }}
                className="mx-auto h-[240px] max-w-sm"
              >
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie
                    data={stats?.listingStatusDistribution.filter((d) => d.count > 0) ?? []}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={55}
                    outerRadius={85}
                  >
                    {(stats?.listingStatusDistribution.filter((d) => d.count > 0) ?? []).map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
            </ChartCard>

            <ChartCard
              title="Popular Categories"
              loading={query.isLoading}
              empty={!stats?.topCategories.length}
              emptyMessage="No categorized listings yet."
            >
              <ChartContainer
                config={{ count: { label: "Listings", color: "#0b5d4b" } }}
                className="h-[240px] w-full"
              >
                <BarChart data={stats?.topCategories ?? []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis tickLine={false} axisLine={false} fontSize={12} allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="var(--color-count)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </ChartCard>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Top Sellers Leaderboard</h2>
            <DataTable
              columns={leaderColumns}
              rows={stats?.leaderboard ?? []}
              rowKey={(row) => row._id}
              loading={query.isLoading}
              emptyTitle="No seller sales yet"
              emptyDescription="Approved sellers with orders will appear here."
            />
          </div>
        </>
      )}
    </div>
  );
}
