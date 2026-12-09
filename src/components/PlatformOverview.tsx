"use client";

import { useHealth } from "@/hooks/useHealth";
import { env } from "@/lib/env";

export function PlatformOverview(): JSX.Element {
  const { health, loading, error } = useHealth();

  return (
    <section className="card" aria-label="Platform status overview">
      <div className="badge">{env.appEnv.toUpperCase()}</div>
      <h1>{env.appName}</h1>
      <p className="subtitle">
        Adaptive learning paths, knowledge retrieval, and interactive AI-assisted quizzes.
      </p>

      <div className="status-panel">
        <h2>API Connection</h2>
        <p className="meta">Endpoint: {env.apiBaseUrl}/health</p>
        {loading && <p className="status-text">Checking backend status...</p>}
        {!loading && health && (
          <p className="status-ok">
            Connected: {health.service} ({health.status}, v{health.version})
          </p>
        )}
        {!loading && error && (
          <p className="status-muted">Backend not reachable locally ({error}).</p>
        )}
      </div>
    </section>
  );
}
