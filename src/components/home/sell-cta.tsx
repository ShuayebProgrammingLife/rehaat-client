"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

type Props = {
  children?: React.ReactNode;
  variant?: React.ComponentProps<typeof Button>["variant"];
  size?: React.ComponentProps<typeof Button>["size"];
  className?: string;
};

export function SellCta({
  children = "Start Selling",
  variant = "cta",
  size = "lg",
  className,
}: Props) {
  const { data: session } = authClient.useSession();

  let href = "/register?intent=sell";
  if (session) {
    const { role, sellerStatus } = session.user;
    if (role === "admin") href = "/dashboard/admin";
    else if (role === "seller") {
      href =
        sellerStatus === "approved"
          ? "/dashboard/seller/listings/create"
          : "/dashboard/seller";
    } else href = "/dashboard/user/become-seller";
  }

  return (
    <Button asChild variant={variant} size={size} className={className}>
      <Link href={href}>{children}</Link>
    </Button>
  );
}
