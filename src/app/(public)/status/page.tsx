"use client";

import { useEffect, useState } from "react";
import { API_URL, getHealth, type HealthResponse } from "@/lib/api";

type State =
  | { kind: "loading" }
  | { kind: "ok"; health: HealthResponse }
  | { kind: "error"; message: string };

export default function StatusPage() {
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    getHealth()
      .then((health) => setState({ kind: "ok", health }))
      .catch((err: Error) => setState({ kind: "error", message: err.message }));
  }, []);

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-semibold">ReHaat system status</h1>
      <p className="mt-1 text-sm text-muted-foreground">API: {API_URL}</p>

      <div className="mt-6 rounded-lg border p-4">
        {state.kind === "loading" && <p>Checking API...</p>}
        {state.kind === "error" && (
          <p className="text-red-700">API unreachable: {state.message}</p>
        )}
        {state.kind === "ok" && (
          <ul className="space-y-1">
            <li>Service: {state.health.data.service}</li>
            <li>Database: {state.health.data.database}</li>
            <li>Checked at: {state.health.data.time}</li>
          </ul>
        )}
      </div>
    </main>
  );
}
