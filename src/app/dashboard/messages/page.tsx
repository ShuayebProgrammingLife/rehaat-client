"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch, useApiMutation, useApiQuery } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { formatDate } from "@/lib/format";

type Conversation = {
  listingId: string;
  otherUserId: string;
  listingTitle: string;
  otherUserName: string;
  lastMessage: string;
  lastAt: string;
};

type MessageItem = {
  _id: string;
  senderId: string;
  receiverId: string;
  text: string;
  createdAt: string;
};

function MessagesContent() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const { data: session } = authClient.useSession();
  const myId = session?.user.id ?? "";

  const initialListing = searchParams.get("listing") ?? "";
  const initialOther = searchParams.get("to") ?? "";

  const [active, setActive] = useState<{ listingId: string; otherUserId: string } | null>(
    initialListing && initialOther ? { listingId: initialListing, otherUserId: initialOther } : null,
  );
  const [text, setText] = useState("");

  const convosQuery = useApiQuery<Conversation[]>(
    ["messages", "conversations"],
    "/api/v1/messages/conversations",
    { refetchInterval: 10_000 },
  );

  const threadQuery = useApiQuery<MessageItem[]>(
    ["messages", "thread", active?.listingId, active?.otherUserId],
    `/api/v1/messages/${active?.listingId}/${active?.otherUserId}`,
    {
      enabled: Boolean(active?.listingId && active?.otherUserId),
      refetchInterval: 5_000,
    },
  );

  const sendMutation = useApiMutation(
    (payload: { listingId: string; receiverId: string; text: string }) =>
      apiFetch("/api/v1/messages", { method: "POST", body: payload }),
    {
      onSuccess: () => {
        setText("");
        void queryClient.invalidateQueries({ queryKey: ["messages"] });
      },
      onError: (err) => toast.error(err.message),
    },
  );

  const convos = convosQuery.data?.data ?? [];
  const messages = threadQuery.data?.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Messages"
        description="Chat directly with buyers and sellers about a listing."
      />

      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="rounded-xl border bg-card p-3">
          {convosQuery.isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : convos.length === 0 ? (
            <p className="p-4 text-center text-sm text-muted-foreground">No conversations yet.</p>
          ) : (
            <ul className="space-y-1">
              {convos.map((c) => {
                const selected =
                  active?.listingId === c.listingId && active?.otherUserId === c.otherUserId;
                return (
                  <li key={`${c.listingId}-${c.otherUserId}`}>
                    <button
                      type="button"
                      onClick={() => setActive({ listingId: c.listingId, otherUserId: c.otherUserId })}
                      className={`w-full rounded-lg p-3 text-left text-sm transition ${
                        selected ? "bg-accent text-primary" : "hover:bg-muted"
                      }`}
                    >
                      <p className="truncate font-semibold">{c.otherUserName}</p>
                      <p className="truncate text-xs text-muted-foreground">{c.listingTitle}</p>
                      <p className="mt-1 truncate text-xs opacity-80">{c.lastMessage}</p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        <section className="flex min-h-[420px] flex-col rounded-xl border bg-card">
          {!active ? (
            <div className="flex flex-1 items-center justify-center p-6">
              <EmptyState
                title="Select a conversation"
                description="Choose a chat from the left or click Message Seller on any listing."
              />
            </div>
          ) : (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {threadQuery.isLoading ? (
                  <Skeleton className="h-20 w-full" />
                ) : messages.length === 0 ? (
                  <p className="text-center text-sm text-muted-foreground">
                    Say hello to start this conversation.
                  </p>
                ) : (
                  messages.map((m) => {
                    const mine = m.senderId === myId;
                    return (
                      <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                        <div
                          className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${
                            mine
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-foreground"
                          }`}
                        >
                          <p>{m.text}</p>
                          <p className="mt-1 text-[10px] opacity-70">{formatDate(m.createdAt)}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = text.trim();
                  if (!trimmed) return;
                  sendMutation.mutate({
                    listingId: active.listingId,
                    receiverId: active.otherUserId,
                    text: trimmed,
                  });
                }}
                className="flex gap-2 border-t p-3"
              >
                <Input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Write a message..."
                  maxLength={1000}
                />
                <Button type="submit" size="icon" disabled={sendMutation.isPending || !text.trim()}>
                  <Send className="size-4" aria-hidden="true" />
                </Button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full rounded-xl" />}>
      <MessagesContent />
    </Suspense>
  );
}
