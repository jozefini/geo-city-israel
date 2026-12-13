// The API hosts come from server environment variables only. The browser
// sees each one's name ("preprod", "production"), never its address.
//
//   BACKEND_URL_PREPROD=https://...
//   BACKEND_URL_PRODUCTION=https://...
//
// Any link of the API works: only its origin is kept, and "/api/" is added.

export const BACKENDS = {
  preprod: { label: "Preprod", env: "BACKEND_URL_PREPROD" },
  production: { label: "Production", env: "BACKEND_URL_PRODUCTION" },
} as const;

export type BackendKey = keyof typeof BACKENDS;

export function backendBase(key: string): string | null {
  if (!(key in BACKENDS)) return null;
  const raw = process.env[BACKENDS[key as BackendKey].env]?.trim();
  if (!raw) return null;
  try {
    const url = new URL(/^[a-z]+:\/\//i.test(raw) ? raw : `https://${raw}`);
    return `https://${url.host}/api/`;
  } catch {
    return null;
  }
}

export function configuredBackends() {
  return (Object.keys(BACKENDS) as BackendKey[])
    .filter((key) => backendBase(key))
    .map((key) => ({ key, label: BACKENDS[key].label }));
}
