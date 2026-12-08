const TOKEN_KEY = "cipsms_access_token";
const EXPIRES_AT_KEY = "cipsms_token_expires_at";

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  const token = window.localStorage.getItem(TOKEN_KEY);
  if (!token) return null;

  const expiresAtRaw = window.localStorage.getItem(EXPIRES_AT_KEY);
  if (expiresAtRaw) {
    const expiresAt = Number(expiresAtRaw);
    if (Number.isFinite(expiresAt) && Date.now() >= expiresAt) {
      clearAccessToken();
      return null;
    }
  }
  return token;
}

export function setAccessToken(token: string, expiresInSeconds: number): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
  const expiresAt = Date.now() + expiresInSeconds * 1000;
  window.localStorage.setItem(EXPIRES_AT_KEY, String(expiresAt));
}

export function clearAccessToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(EXPIRES_AT_KEY);
}
