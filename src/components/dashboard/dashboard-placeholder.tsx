import { ChartCard } from "@/components/dashboard/chart-card";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type DashboardPlaceholderProps = {
  title: string;
  description: string;
  emptyTitle?: string;
  emptyDescription?: string;
  stats?: string[];
  showChart?: boolean;
  actions?: React.ReactNode;
};

export function DashboardPlaceholder({
  title,
  description,
  emptyTitle = "No records yet",
  emptyDescription = "This section is ready for live data in the next milestone.",
  stats,
  showChart = false,
  actions,
}: DashboardPlaceholderProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        actions={actions}
      />

      {stats && stats.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((label) => (
            <StatCard key={label} label={label} loading />
          ))}
        </div>
      )}

      {showChart && (
        <ChartCard
          title="Activity overview"
          description="Charts will appear here once analytics endpoints are connected."
          empty
          emptyMessage="No activity recorded yet."
        />
      )}

      <Tabs defaultValue="empty" className="w-full">
        <TabsList>
          <TabsTrigger value="empty">Empty</TabsTrigger>
          <TabsTrigger value="loading">Loading</TabsTrigger>
          <TabsTrigger value="error">Error</TabsTrigger>
        </TabsList>

        <TabsContent value="empty" className="mt-4">
          <EmptyState title={emptyTitle} description={emptyDescription} />
        </TabsContent>

        <TabsContent value="loading" className="mt-4">
          <div
            className="space-y-3 rounded-xl border bg-card p-5"
            role="status"
            aria-label={`Loading ${title}`}
          >
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </TabsContent>

        <TabsContent value="error" className="mt-4">
          <ErrorState
            title={`Could not load ${title.toLowerCase()}`}
            description="Something went wrong while fetching this view. Please try again."
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
