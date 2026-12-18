import Link from "next/link";
import { PackageOpen, TriangleAlert, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  icon?: LucideIcon;
  title: string;
  description?: string;
  children?: React.ReactNode;
};

export function EmptyState({
  icon: Icon = PackageOpen,
  title,
  description,
  children,
}: Props) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-14 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-accent text-primary">
        <Icon className="size-7" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {children && (
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          {children}
        </div>
      )}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load this right now. Please try again in a moment.",
  retryHref = "/",
}: {
  title?: string;
  description?: string;
  retryHref?: string;
}) {
  return (
    <EmptyState icon={TriangleAlert} title={title} description={description}>
      <Button asChild variant="outline">
        <Link href={retryHref}>Try again</Link>
      </Button>
      <Button asChild variant="ghost">
        <Link href="/">Back to home</Link>
      </Button>
    </EmptyState>
  );
}
