"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { safeNextPath } from "@/lib/dashboard-nav";
import { PasswordInput } from "@/components/password-input";

const input = "w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground";

function passwordProblem(p: string) {
  if (p.length < 6) return "Password must be at least 6 characters";
  if (!/[A-Z]/.test(p)) return "Password needs an uppercase letter";
  if (!/[a-z]/.test(p)) return "Password needs a lowercase letter";
  return null;
}

function RegisterPageForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [intent, setIntent] = useState<"buy" | "sell">("buy");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    if (!name) return setError("Name is required");
    const problem = passwordProblem(password);
    if (problem) return setError(problem);

    setLoading(true);
    const { data, error } = await authClient.signUp.email({
      name,
      email,
      password,
      signupIntent: intent,
    });
    setLoading(false);

    if (error) return setError(error.message ?? "Registration failed");
    const next = searchParams.get("next");
    const role = (data?.user as { role?: string } | undefined)?.role ?? (intent === "sell" ? "seller" : "user");
    router.replace(safeNextPath(next, role));
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      <input name="name" placeholder="Full name" className={input} />
      <input
        name="email"
        type="email"
        placeholder="Email"
        className={input}
      />
      <PasswordInput
        name="password"
        placeholder="Password"
        autoComplete="new-password"
      />

      <div className="grid grid-cols-2 gap-3">
        {(["buy", "sell"] as const).map((value) => (
          <button
            type="button"
            key={value}
            onClick={() => setIntent(value)}
            className={`rounded-lg border p-3 text-left transition-colors ${
              intent === value
                ? "border-primary bg-accent text-accent-foreground"
                : "border-input bg-card hover:bg-muted"
            }`}
          >
            <div className="font-medium">
              {value === "buy" ? "I want to Buy" : "I want to Sell"}
            </div>
            <div className="text-xs text-muted-foreground">
              {value === "buy"
                ? "Browse and purchase now"
                : "Needs admin approval to list"}
            </div>
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}
      <button
        disabled={loading}
        className="w-full rounded-lg bg-green-800 py-2 text-white disabled:opacity-60"
      >
        {loading ? "Creating account..." : "Register"}
      </button>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-2xl font-semibold">Create your ReHaat account</h1>
      <Suspense fallback={<div className="mt-6 h-64 animate-pulse rounded-lg bg-muted" />}>
        <RegisterPageForm />
      </Suspense>
    </main>
  );
}
