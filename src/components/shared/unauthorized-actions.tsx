"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { accountLinks } from "@/lib/nav";

export function UnauthorizedActions() {
  const { data: session, isPending } = authClient.useSession();

  return (
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      {isPending ? null : session ? (
        <Button asChild size="lg">
          <Link href={accountLinks(session.user.role)[0].href}>
            Go to my dashboard
          </Link>
        </Button>
      ) : (
        <Button asChild size="lg">
          <Link href="/login">Log in</Link>
        </Button>
      )}
      <Button
        asChild
        size="lg"
        variant="outline"
        className="border-primary text-primary hover:bg-accent"
      >
        <Link href="/">Back to home</Link>
      </Button>
    </div>
  );
}
