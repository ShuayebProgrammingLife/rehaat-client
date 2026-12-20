import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import { UnauthorizedActions } from "@/components/shared/unauthorized-actions";

export const metadata: Metadata = { title: "Access denied" };

export default function UnauthorizedPage() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <span className="flex size-20 items-center justify-center rounded-full bg-accent text-primary">
        <ShieldAlert className="size-10" aria-hidden="true" />
      </span>
      <p className="mt-6 font-heading text-6xl font-bold tracking-tight text-primary">
        403
      </p>
      <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
        You don&apos;t have access to this page
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        This area is for a different type of account, or you need to log in
        first. If you think this is a mistake, contact us.
      </p>
      <UnauthorizedActions />
    </section>
  );
}
