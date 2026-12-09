"use client";

import { useEffect, useState } from "react";

import { healthService } from "@/services/healthService";
import type { HealthResponse } from "@/types/api";

interface UseHealthResult {
  health: HealthResponse | null;
  loading: boolean;
  error: string | null;
}

export function useHealth(): UseHealthResult {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function checkHealth(): Promise<void> {
      setLoading(true);
      setError(null);
      try {
        const result = await healthService.getHealth();
        if (active) {
          setHealth(result);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Backend unavailable");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void checkHealth();

    return () => {
      active = false;
    };
  }, []);

  return { health, loading, error };
}
