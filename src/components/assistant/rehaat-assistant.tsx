"use client";

import Link from "next/link";
import { useState } from "react";
import { Bot, Loader2, Send, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { API_URL } from "@/lib/api";
import { formatBDT } from "@/lib/format";

type CompactListing = {
  _id: string;
  title: string;
  price: number;
  condition: string;
  location: string;
};

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  listings?: CompactListing[];
};

const SUGGESTIONS = [
  "How do I sell?",
  "How does payment work?",
  "Find a used laptop",
];

export function ReHaatAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastPayload, setLastPayload] = useState<Array<{ role: "user" | "assistant"; content: string }> | null>(null);

  async function send(text: string, retryPayload?: Array<{ role: "user" | "assistant"; content: string }>) {
    const trimmed = text.trim();
    if (!retryPayload && !trimmed) return;

    setError(null);
    const nextMessages: ChatMessage[] = retryPayload
      ? messages
      : [...messages, { role: "user", content: trimmed }];

    if (!retryPayload) {
      setMessages(nextMessages);
      setInput("");
    }

    const payloadMessages = (retryPayload ?? nextMessages)
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 500) }));

    setLastPayload(payloadMessages);
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/assistant/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: payloadMessages }),
      });
      const body = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        data?: { reply: string; listings: CompactListing[] };
      } | null;

      if (!res.ok || !body?.success || !body.data) {
        throw new Error(body?.message ?? "ReHaat Assistant could not respond right now.");
      }

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: body.data!.reply,
          listings: body.data!.listings ?? [],
        },
      ]);
      setLastPayload(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open ReHaat Assistant"
        className="fixed bottom-5 right-5 z-40 h-12 gap-2 rounded-full px-4 shadow-lg"
      >
        <Sparkles className="size-4" aria-hidden="true" />
        <span className="hidden sm:inline">ReHaat Assistant</span>
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          className="flex w-full flex-col gap-0 p-0 sm:max-w-md"
        >
          <SheetHeader className="flex flex-row items-center justify-between border-b px-4 py-3.5">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Bot className="size-4" aria-hidden="true" />
              </span>
              <SheetTitle className="text-base">ReHaat Assistant</SheetTitle>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Close assistant"
              onClick={() => setOpen(false)}
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          </SheetHeader>

          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.length === 0 && (
              <div className="space-y-3 rounded-xl border bg-muted/40 p-4 text-sm">
                <p className="font-medium">
                  Ask me to find pre-owned items or explain how buying, selling, and payments work on ReHaat.
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => void send(chip)}
                      className="rounded-full border bg-card px-3 py-1 text-xs font-medium transition hover:border-primary hover:text-primary"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col gap-2 ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "border bg-card text-foreground"
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.content}</p>
                </div>

                {msg.listings && msg.listings.length > 0 && (
                  <ul className="w-full space-y-2">
                    {msg.listings.map((item) => (
                      <li
                        key={item._id}
                        className="flex items-center justify-between gap-3 rounded-xl border bg-card p-3 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium">{item.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatBDT(item.price)} · {item.condition} · {item.location}
                          </p>
                        </div>
                        <Button asChild size="sm" variant="outline" onClick={() => setOpen(false)}>
                          <Link href={`/listings/${item._id}`}>View</Link>
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
                <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
                <span>Thinking...</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-center justify-between gap-2 rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-xs text-destructive"
              >
                <span>{error}</span>
                {lastPayload && (
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() => void send("", lastPayload)}
                  >
                    Retry
                  </Button>
                )}
              </div>
            )}
          </div>

          <div className="border-t bg-card p-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send(input);
              }}
              className="flex gap-2"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about listings or ReHaat..."
                maxLength={500}
                disabled={loading}
                aria-label="Message ReHaat Assistant"
              />
              <Button type="submit" size="icon" disabled={loading || !input.trim()} aria-label="Send">
                <Send className="size-4" aria-hidden="true" />
              </Button>
            </form>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">
              Recommendations come from real ReHaat listings
            </p>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
