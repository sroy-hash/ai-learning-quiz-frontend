export const env = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "AI Learning & Quiz Platform",
  appEnv: process.env.NEXT_PUBLIC_APP_ENV ?? "dev",
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000",
} as const;
