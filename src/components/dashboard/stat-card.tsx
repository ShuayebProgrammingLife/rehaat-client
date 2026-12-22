import { cn } from "cn";
import { Skeleton } from "@/components/ui/skeleton";

type StatCardProps = {
  label: string;
  value?: string | number;
  hint?: string;
  icon?: React.ReactNode;
  loading?: boolean;
  className?: string;
};

export function StatCard({
  label,
  value,
  hint,
  icon,
  loading = false,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "flex h-full flex-col justify-between rounded-xl border bg-card p-5 shadow-xs",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {icon && (
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
      </div>
      <div className="mt-3 space-y-1">
        {loading ? (
          <>
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-3.5 w-32" />
          </>
        ) : (
          <>
            <p className="font-heading text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
              {value ?? "—"}
            </p>
            {hint && (
              <p className="text-xs text-muted-foreground">{hint}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
