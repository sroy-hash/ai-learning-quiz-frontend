import { apiRequest } from "@/lib/apiClient";
import type { HealthResponse } from "@/types/api";

export const healthService = {
  getHealth(): Promise<HealthResponse> {
    return apiRequest<HealthResponse>("/health", {
      cache: "no-store",
    });
  },
};
