export interface HealthResponse {
  status: string;
  service: string;
  environment: string;
  version: string;
}

export interface ApiErrorPayload {
  detail?: string;
  message?: string;
}
