"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { safeNextPath } from "@/lib/dashboard-nav";
import { PasswordInput } from "@/components/password-input";

const input = "w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    setLoading(true);
    const { data, error } = await authClient.signIn.email({
      email: String(form.get("email") ?? "").trim(),
      password: String(form.get("password") ?? ""),
    });
    setLoading(false);
    if (error) return setError(error.message ?? "Invalid email or password");

    const next = searchParams.get("next");
    const role = (data?.user as { role?: string } | undefined)?.role;
    router.replace(safeNextPath(next, role));
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      <input
        name="email"
        type="email"
        placeholder="Email"
        className={input}
      />
      <PasswordInput
        name="password"
        placeholder="Password"
        autoComplete="current-password"
      />
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button
        disabled={loading}
        className="w-full rounded-lg bg-green-800 py-2 text-white disabled:opacity-60"
      >
        {loading ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-2xl font-semibold">Welcome back</h1>
      <Suspense fallback={<div className="mt-6 h-48 animate-pulse rounded-lg bg-muted" />}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
