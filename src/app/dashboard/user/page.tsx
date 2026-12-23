"use client";

import Link from "next/link";
import { Heart, ShoppingBag, Star, Wallet } from "lucide-react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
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

type UserStats = {
  totalOrders: number;
  totalSpent: number;
  wishlistCount: number;
  recentOrders: Array<{
    _id: string;
    amount: number;
    status: string;
    paymentStatus: string;
    snapshot: { title: string };
    createdAt: string;
  }>;
  recentReviews: Array<{
    _id: string;
    orderId: string;
    rating: number;
    comment: string;
    listingTitle?: string;
    createdAt: string;
  }>;
  monthlySpending: Array<{ month: string; amount: number; orders: number }>;
};

export default function UserOverviewPage() {
  const query = useApiQuery<UserStats>(["user-stats"], "/api/v1/user/stats");
  const stats = query.data?.data;

  const orderColumns: DataTableColumn<UserStats["recentOrders"][number]>[] = [
    {
      id: "title",
      header: "Item",
      cell: (row) => (
        <Link href={`/dashboard/user/orders/${row._id}`} className="font-medium hover:text-primary hover:underline">
          {row.snapshot.title}
        </Link>
      ),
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
      header: "Placed",
      cell: (row) => <span className="text-xs text-muted-foreground">{formatDate(row.createdAt)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Buyer Overview"
        description="Track your orders, spending, wishlist, and recent reviews."
      />

      {query.isError ? (
        <div className="space-y-3">
          <ErrorState title="Could not load overview" description={query.error.message} />
          <div className="flex justify-center">
            <Button variant="outline" onClick={() => void query.refetch()}>Try again</Button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Orders"
              value={stats?.totalOrders ?? 0}
              icon={<ShoppingBag className="size-4" />}
              loading={query.isLoading}
            />
            <StatCard
              label="Total Spent"
              value={formatBDT(stats?.totalSpent ?? 0)}
              icon={<Wallet className="size-4" />}
              loading={query.isLoading}
            />
            <StatCard
              label="Wishlist Count"
              value={stats?.wishlistCount ?? 0}
              icon={<Heart className="size-4" />}
              loading={query.isLoading}
            />
            <StatCard
              label="Recent Reviews"
              value={stats?.recentReviews.length ?? 0}
              icon={<Star className="size-4" />}
              loading={query.isLoading}
            />
          </div>

          <ChartCard
            title="Monthly Spending (Last 12 Months)"
            loading={query.isLoading}
            empty={!stats?.monthlySpending.some((m) => m.amount > 0)}
            emptyMessage="No spending recorded yet."
          >
            <ChartContainer
              config={{ amount: { label: "Spent (BDT)", color: "#0b5d4b" } }}
              className="h-[240px] w-full"
            >
              <LineChart data={stats?.monthlySpending ?? []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="amount" stroke="var(--color-amount)" strokeWidth={2} dot={false} />
              </LineChart>
            </ChartContainer>
          </ChartCard>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Recent Orders</h2>
              <Button asChild variant="ghost" size="sm">
                <Link href="/dashboard/user/orders">View all</Link>
              </Button>
            </div>
            <DataTable
              columns={orderColumns}
              rows={stats?.recentOrders ?? []}
              rowKey={(row) => row._id}
              loading={query.isLoading}
              emptyTitle="No orders yet"
              emptyDescription="Your recent orders will appear here."
            />
          </div>
        </>
      )}
    </div>
  );
}
