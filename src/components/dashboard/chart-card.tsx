import { cn } from "cn";
import { AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type ChartCardProps = {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  loading?: boolean;
  error?: string | null;
  empty?: boolean;
  emptyMessage?: string;
  children?: React.ReactNode;
  className?: string;
};

export function ChartCard({
  title,
  description,
  actions,
  loading = false,
  error = null,
  empty = false,
  emptyMessage = "No chart data available yet.",
  children,
  className,
}: ChartCardProps) {
  return (
    <section
      className={cn(
        "flex h-full flex-col rounded-xl border bg-card p-5 shadow-xs",
        className,
      )}
    >
      <header className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          {description && (
            <p className="mt-0.5 text-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="shrink-0">{actions}</div>}
      </header>

      <div className="min-h-[220px] flex-1">
        {loading ? (
          <div
            className="flex h-full min-h-[220px] flex-col justify-end gap-3"
            role="status"
            aria-label={`Loading ${title}`}
          >
            <div className="flex h-40 items-end gap-2">
              <Skeleton className="h-[45%] flex-1" />
              <Skeleton className="h-[75%] flex-1" />
              <Skeleton className="h-[55%] flex-1" />
              <Skeleton className="h-[90%] flex-1" />
              <Skeleton className="h-[65%] flex-1" />
              <Skeleton className="h-[80%] flex-1" />
            </div>
            <Skeleton className="h-3 w-full" />
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex h-full min-h-[220px] flex-col items-center justify-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 p-6 text-center text-sm text-destructive"
          >
            <AlertCircle className="size-5" aria-hidden="true" />
            <p>{error}</p>
          </div>
        ) : empty ? (
          <div className="flex h-full min-h-[220px] items-center justify-center rounded-lg border border-dashed bg-background/60 p-6 text-center text-sm text-muted-foreground">
            {emptyMessage}
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}
