"use client";

import Link from "next/link";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch, useApiMutation, useApiQuery } from "@/lib/api-client";
import { formatDate } from "@/lib/format";

type NotificationItem = {
  _id: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
};

const NOTIFICATIONS_KEY = ["notifications"] as const;

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const query = useApiQuery<NotificationItem[]>(
    NOTIFICATIONS_KEY,
    "/api/v1/notifications?limit=10",
  );

  const items = query.data?.data ?? [];
  const unreadCount =
    typeof query.data?.meta?.unreadCount === "number"
      ? query.data.meta.unreadCount
      : items.filter((item) => !item.isRead).length;

  const markOne = useApiMutation(
    (id: string) =>
      apiFetch<null>(`/api/v1/notifications/${encodeURIComponent(id)}/read`, {
        method: "PATCH",
      }),
    {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
      },
      onError: (err) => {
        toast.error(err.message || "Could not mark notification as read");
      },
    },
  );

  const markAll = useApiMutation(
    () => apiFetch<null>("/api/v1/notifications/read-all", { method: "PATCH" }),
    {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
        toast.success("All notifications marked as read");
      },
      onError: (err) => {
        toast.error(err.message || "Could not mark notifications as read");
      },
    },
  );

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={
            unreadCount > 0
              ? `Notifications (${unreadCount} unread)`
              : "Notifications"
          }
          className="relative size-9"
        >
          <Bell className="size-4.5" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex min-w-4.5 items-center justify-center rounded-full bg-cta px-1 text-[10px] font-bold leading-4 text-cta-foreground tabular-nums">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80 max-w-[92vw] p-0">
        <div className="flex items-center justify-between px-3 py-2.5">
          <DropdownMenuLabel className="p-0 text-sm font-semibold">
            Notifications
          </DropdownMenuLabel>
          {unreadCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={markAll.isPending}
              onClick={() => markAll.mutate()}
              className="gap-1 text-primary hover:text-primary"
            >
              <CheckCheck className="size-3.5" aria-hidden="true" />
              Mark all read
            </Button>
          )}
        </div>
        <DropdownMenuSeparator className="m-0" />

        <div className="max-h-80 overflow-y-auto p-1">
          {query.isLoading ? (
            <div className="space-y-2 p-2" role="status" aria-label="Loading notifications">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : query.isError ? (
            <div className="space-y-2 p-4 text-center text-sm">
              <p className="text-destructive">
                {query.error.message || "Could not load notifications."}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void query.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : items.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">
              You have no notifications yet.
            </p>
          ) : (
            <ul className="space-y-1">
              {items.map((item) => {
                const content = (
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`mt-1.5 size-2 shrink-0 rounded-full ${
                        item.isRead ? "bg-transparent" : "bg-cta"
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-sm font-medium leading-snug">
                        {item.title}
                      </p>
                      <p className="line-clamp-2 text-xs text-muted-foreground">
                        {item.message}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {formatDate(item.createdAt)}
                      </p>
                    </div>
                  </div>
                );

                return (
                  <li key={item._id}>
                    {item.link ? (
                      <Link
                        href={item.link}
                        onClick={() => {
                          if (!item.isRead) markOne.mutate(item._id);
                          setOpen(false);
                        }}
                        className={`block rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          item.isRead ? "opacity-75" : "bg-accent/50"
                        }`}
                      >
                        {content}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (!item.isRead) markOne.mutate(item._id);
                        }}
                        className={`block w-full rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          item.isRead ? "opacity-75" : "bg-accent/50"
                        }`}
                      >
                        {content}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
