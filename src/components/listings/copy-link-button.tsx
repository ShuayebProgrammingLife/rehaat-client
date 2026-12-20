"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function CopyLinkButton() {
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to your clipboard");
    } catch {
      toast.error("Could not copy the link");
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="h-11 w-full"
      onClick={copy}
    >
      <Share2 className="size-4" aria-hidden="true" />
      Copy link
    </Button>
  );
}
