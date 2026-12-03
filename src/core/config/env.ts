export interface AppConfig {
  readonly apiBaseUrl: string;
  readonly genaiBaseUrl: string;
  readonly requestTimeoutMs: number;
  readonly enableDemoAuth: boolean;
  readonly gaMeasurementId: string;
  readonly playStoreUrl: string;
  readonly adminUsernames: readonly string[];
}

export const DEMO_ADMIN_USERNAME = 'admin.uttt';

const rawApiUrl = import.meta.env?.VITE_API_BASE_URL ?? 'http://localhost:8000';
const rawGenaiUrl = import.meta.env?.VITE_GENAI_BASE_URL ?? 'http://localhost:8001';
const enableDemoAuth = (import.meta.env?.VITE_ENABLE_DEMO_AUTH ?? 'true') !== 'false';

export function parseAdminUsernames(
  raw: string | undefined,
  includeDemoAccount: boolean
): string[] {
  const configured = (raw ?? '')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter((value) => value.length > 0);

  const demo = includeDemoAccount ? [DEMO_ADMIN_USERNAME] : [];
  return Array.from(new Set([...configured, ...demo]));
}

export function isAdminUserName(
  userName: string | null | undefined,
  adminUsernames: readonly string[]
): boolean {
  if (typeof userName !== 'string' || userName.trim().length === 0) {
    return false;
  }
  if (adminUsernames.length === 0) {
    return false;
  }
  return adminUsernames.includes(userName.trim().toLowerCase());
}

export const appConfig: AppConfig = {
  apiBaseUrl: rawApiUrl.replace(/\/+$/, ''),
  genaiBaseUrl: rawGenaiUrl.replace(/\/+$/, ''),
  requestTimeoutMs: 15000,
  enableDemoAuth,
  gaMeasurementId: (import.meta.env?.VITE_GA_MEASUREMENT_ID || 'G-XX5FZKDF1B').trim(),
  playStoreUrl: (import.meta.env?.VITE_PLAY_STORE_URL ?? '').trim(),
  adminUsernames: parseAdminUsernames(import.meta.env?.VITE_ADMIN_USERNAMES, enableDemoAuth),
};
