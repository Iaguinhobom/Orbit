export interface OrbitBindings {
  ORBIT_ENV?: string;
  ORBIT_ALLOWED_ORIGINS?: string;
  ORBIT_EXECUTION_DRIVER?: string;
  GITHUB_APP_ID?: string;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  GITHUB_WEBHOOK_SECRET?: string;
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  OBITOTECH_BASE_URL?: string;
  OBITOTECH_API_KEY?: string;
  CLOUDFLARE_ACCOUNT_ID?: string;
  CLOUDFLARE_API_TOKEN?: string;
  /** Optional Cloudflare D1 binding (enabled in Phase 2+) */
  DB?: unknown;
}

export type OrbitEnvironment = 'development' | 'staging' | 'production';

export const DEFAULT_ALLOWED_ORIGINS = [
  'http://127.0.0.1:5173',
  'http://localhost:5173',
];

export function resolveEnvironment(env: OrbitBindings): OrbitEnvironment {
  if (env.ORBIT_ENV === 'production' || env.ORBIT_ENV === 'staging') {
    return env.ORBIT_ENV;
  }
  return 'development';
}

export function resolveAllowedOrigins(env: OrbitBindings): string[] {
  const raw = env.ORBIT_ALLOWED_ORIGINS?.trim();
  if (!raw) {
    return DEFAULT_ALLOWED_ORIGINS;
  }
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function hasNonEmptyEnvValue(value: string | undefined): boolean {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.toLowerCase() !== 'disabled';
}

export function getEnvFromProcess(): OrbitBindings {
  return {
    ORBIT_ENV: process.env.ORBIT_ENV,
    ORBIT_ALLOWED_ORIGINS: process.env.ORBIT_ALLOWED_ORIGINS,
    ORBIT_EXECUTION_DRIVER: process.env.ORBIT_EXECUTION_DRIVER,
    GITHUB_APP_ID: process.env.GITHUB_APP_ID,
    GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID,
    GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET,
    GITHUB_WEBHOOK_SECRET: process.env.GITHUB_WEBHOOK_SECRET,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    GEMINI_MODEL: process.env.GEMINI_MODEL,
    OBITOTECH_BASE_URL: process.env.OBITOTECH_BASE_URL,
    OBITOTECH_API_KEY: process.env.OBITOTECH_API_KEY,
    CLOUDFLARE_ACCOUNT_ID: process.env.CLOUDFLARE_ACCOUNT_ID,
    CLOUDFLARE_API_TOKEN: process.env.CLOUDFLARE_API_TOKEN,
  };
}
