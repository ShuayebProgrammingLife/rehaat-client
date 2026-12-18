"use client";

import { useState } from "react";
import { API_URL } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const checks = [
  { label: "GET /me", path: "/api/v1/me" },
  { label: "My listings (approved seller)", path: "/api/v1/seller/listings" },
  { label: "All listings (admin)", path: "/api/v1/admin/listings" },
  { label: "My notifications", path: "/api/v1/notifications" },
];

export default function MePage() {
  const { data: session, isPending } = authClient.useSession();
  const [result, setResult] = useState<string>("");

  async function call(path: string) {
    setResult("Loading...");
    const { data, error } = await authClient.token();
    if (error || !data)
      return setResult(`Could not get token: ${error?.message}`);
    const res = await fetch(`${API_URL}${path}`, {
      headers: { Authorization: `Bearer ${data.token}` },
    });
    setResult(
      `HTTP ${res.status}\n${JSON.stringify(await res.json(), null, 2)}`,
    );
  }
  
  async function copyToken() {
      const { data } = await authClient.token();
      if (data) {
        await navigator.clipboard.writeText(data.token);
        setResult("JWT copied to clipboard. It is valid for 15 minutes.");
      }
  }
  
  if (isPending) return <main className="p-8">Loading session...</main>;
  if (!session)
    return (
      <main className="p-8">
        Not signed in.{" "}
        <a className="underline" href="/login">
          Login
        </a>
      </main>
    );

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-8">
      <h1 className="text-2xl font-semibold">Session (temporary dev page)</h1>
      <pre className="overflow-auto rounded-lg bg-neutral-100 p-3 text-xs">
        {JSON.stringify(session.user, null, 2)}
      </pre>
      <div className="flex flex-wrap gap-2">
        {checks.map((c) => (
          <button
            key={c.path}
            onClick={() => call(c.path)}
            className="rounded-lg border px-3 py-1.5 text-sm"
          >
            {c.label}
          </button>
        ))}

        <button
          onClick={copyToken}
          className="rounded-lg border px-3 py-1.5 text-sm"
        >
          Copy JWT
        </button>

        
        <button
          onClick={() =>
            authClient.signOut().then(() => location.assign("/login"))
          }
          className="rounded-lg border px-3 py-1.5 text-sm"
        >
          Sign out
        </button>
      </div>
      <pre className="overflow-auto rounded-lg bg-neutral-900 p-3 text-xs text-green-300">
        {result}
      </pre>
    </main>
  );
}
