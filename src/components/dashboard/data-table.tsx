"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export type DataTableColumn<T> = {
  id: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  className?: string;
  mobileHidden?: boolean;
};

type DataTableProps<T> = {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  skeletonRows?: number;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: React.ReactNode;
  page?: number;
  totalPages?: number;
  total?: number;
  onPageChange?: (page: number) => void;
};

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading = false,
  skeletonRows = 5,
  error = null,
  onRetry,
  emptyTitle = "No records found",
  emptyDescription = "Nothing matches your current view yet.",
  emptyAction,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  filters,
  page,
  totalPages,
  total,
  onPageChange,
}: DataTableProps<T>) {
  const showToolbar = Boolean(onSearchChange || filters);
  const showPagination =
    typeof page === "number" &&
    typeof totalPages === "number" &&
    totalPages > 1 &&
    Boolean(onPageChange);

  return (
    <div className="space-y-4">
      {showToolbar && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {onSearchChange && (
            <div className="relative w-full sm:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchValue ?? ""}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-10 bg-card pl-9"
              />
            </div>
          )}
          {filters && (
            <div className="flex flex-wrap items-center gap-2">{filters}</div>
          )}
        </div>
      )}

      {error ? (
        <div className="space-y-3">
          <ErrorState
            title="Could not load data"
            description={error}
          />
          {onRetry && (
            <div className="flex justify-center">
              <Button variant="outline" onClick={onRetry}>
                Try again
              </Button>
            </div>
          )}
        </div>
      ) : loading ? (
        <>
          <div
            className="hidden overflow-hidden rounded-xl border bg-card md:block"
            role="status"
            aria-label="Loading table"
          >
            <Table>
              <TableHeader>
                <TableRow>
                  {columns.map((column) => (
                    <TableHead key={column.id} className={column.className}>
                      {column.header}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: skeletonRows }).map((_, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {columns.map((column) => (
                      <TableCell key={column.id}>
                        <Skeleton className="h-4 w-full max-w-[160px]" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div
            className="grid gap-3 md:hidden"
            role="status"
            aria-label="Loading list"
          >
            {Array.from({ length: Math.min(skeletonRows, 3) }).map(
              (_, cardIndex) => (
                <div
                  key={cardIndex}
                  className="space-y-3 rounded-xl border bg-card p-4"
                >
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3.5 w-1/2" />
                  <Skeleton className="h-3.5 w-1/3" />
                </div>
              ),
            )}
          </div>
        </>
      ) : rows.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription}>
          {emptyAction}
        </EmptyState>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border bg-card md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  {columns.map((column) => (
                    <TableHead key={column.id} className={column.className}>
                      {column.header}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={rowKey(row)}>
                    {columns.map((column) => (
                      <TableCell key={column.id} className={column.className}>
                        {column.cell(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <ul className="grid gap-3 md:hidden">
            {rows.map((row) => (
              <li
                key={rowKey(row)}
                className="space-y-2.5 rounded-xl border bg-card p-4 shadow-xs"
              >
                {columns
                  .filter((column) => !column.mobileHidden)
                  .map((column) => (
                    <div
                      key={column.id}
                      className="flex items-start justify-between gap-4 text-sm"
                    >
                      <span className="shrink-0 font-medium text-muted-foreground">
                        {column.header}
                      </span>
                      <div className="min-w-0 text-right">
                        {column.cell(row)}
                      </div>
                    </div>
                  ))}
              </li>
            ))}
          </ul>
        </>
      )}

      {showPagination && (
        <div className="flex flex-col items-center justify-between gap-3 pt-1 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
            {typeof total === "number" ? ` (${total} total)` : ""}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange!(page - 1)}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange!(page + 1)}
            >
              Next
              <ChevronRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
