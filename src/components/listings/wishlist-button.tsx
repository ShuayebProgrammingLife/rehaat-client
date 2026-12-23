"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";

export function WishlistButton({ listingId }: { listingId: string }) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!session) return;
    let active = true;
    apiFetch<Array<{ _id: string }>>("/api/v1/wishlist")
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setSaved(res.data.some((item) => item._id === listingId));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [session, listingId]);

  async function toggle() {
    if (!session) {
      router.push(`/login?next=${encodeURIComponent(`/listings/${listingId}`)}`);
      return;
    }

    setLoading(true);
    try {
      if (saved) {
        await apiFetch(`/api/v1/wishlist/${encodeURIComponent(listingId)}`, {
          method: "DELETE",
        });
        setSaved(false);
        toast.success("Removed from wishlist");
      } else {
        await apiFetch(`/api/v1/wishlist/${encodeURIComponent(listingId)}`, {
          method: "POST",
        });
        setSaved(true);
        toast.success("Saved to wishlist");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update wishlist");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      disabled={loading}
      onClick={toggle}
      aria-pressed={saved}
      className="w-full gap-2"
    >
      <Heart
        className={`size-4 ${saved ? "fill-cta text-cta" : ""}`}
        aria-hidden="true"
      />
      {saved ? "Saved in wishlist" : "Save to wishlist"}
    </Button>
  );
}
