"use client";

import Link from "next/link";
import { Package, Receipt, Truck, Wallet } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, XAxis, YAxis } from "recharts";
import { ChartCard } from "@/components/dashboard/chart-card";
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ErrorState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { useApiQuery } from "@/lib/api-client";
import { formatBDT, formatDate } from "@/lib/format";

type SellerStats = {
  listings: { total: number; approved: number; pending: number; sold: number; rejected: number };
  listingStatusDistribution: Array<{ status: string; count: number }>;
  ordersReceived: number;
  totalRevenue: number;
  pendingShipments: number;
  recentOrders: Array<{
    _id: string;
    amount: number;
    status: string;
    paymentStatus: string;
    snapshot: { title: string };
    buyerName?: string;
    createdAt: string;
  }>;
  monthlyRevenue: Array<{ month: string; revenue: number }>;
  monthlyOrders: Array<{ month: string; orders: number }>;
};

const PIE_COLORS = ["#0b5d4b", "#b45309", "#15803d", "#b91c1c"];

export default function SellerOverviewPage() {
  const query = useApiQuery<SellerStats>(["seller-stats"], "/api/v1/seller/stats");
  const stats = query.data?.data;

  const orderColumns: DataTableColumn<SellerStats["recentOrders"][number]>[] = [
    {
      id: "item",
      header: "Item",
      cell: (row) => <span className="font-medium">{row.snapshot.title}</span>,
    },
    {
      id: "buyer",
      header: "Buyer",
      cell: (row) => <span>{row.buyerName ?? "Buyer"}</span>,
    },
    {
      id: "amount",
      header: "Amount",
      cell: (row) => <span className="tabular-nums">{formatBDT(row.amount)}</span>,
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      id: "date",
      header: "Date",
      cell: (row) => <span className="text-xs text-muted-foreground">{formatDate(row.createdAt)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Seller Overview"
        description="Monitor your listings, orders received, revenue, and pending shipments."
      />

      {query.isError ? (
        <div className="space-y-3">
          <ErrorState title="Could not load seller stats" description={query.error.message} />
          <div className="flex justify-center">
            <Button variant="outline" onClick={() => void query.refetch()}>Try again</Button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Listings"
              value={stats?.listings.total ?? 0}
              hint={`${stats?.listings.approved ?? 0} active · ${stats?.listings.pending ?? 0} pending · ${stats?.listings.sold ?? 0} sold`}
              icon={<Package className="size-4" />}
              loading={query.isLoading}
            />
            <StatCard
              label="Orders Received"
              value={stats?.ordersReceived ?? 0}
              icon={<Receipt className="size-4" />}
              loading={query.isLoading}
            />
            <StatCard
              label="Total Revenue"
              value={formatBDT(stats?.totalRevenue ?? 0)}
              icon={<Wallet className="size-4" />}
              loading={query.isLoading}
            />
            <StatCard
              label="Pending Shipments"
              value={stats?.pendingShipments ?? 0}
              icon={<Truck className="size-4" />}
              loading={query.isLoading}
            />
          </div>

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

          <ChartCard
            title="Listing Status Distribution"
            loading={query.isLoading}
            empty={!stats?.listingStatusDistribution.some((d) => d.count > 0)}
            emptyMessage="No listings created yet."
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

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Recent Orders</h2>
              <Button asChild variant="ghost" size="sm">
                <Link href="/dashboard/seller/sales">View all</Link>
              </Button>
            </div>
            <DataTable
              columns={orderColumns}
              rows={stats?.recentOrders ?? []}
              rowKey={(row) => row._id}
              loading={query.isLoading}
              emptyTitle="No sales yet"
              emptyDescription="Orders received for your listings will appear here."
            />
          </div>
        </>
      )}
    </div>
  );
}
