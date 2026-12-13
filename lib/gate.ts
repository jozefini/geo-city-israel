// The site's password gate. The password is APP_PASSWORD (a server
// environment variable). A right password sets a cookie holding a hash of
// it, never the password itself; changing the password signs everyone out.

export const GATE_COOKIE = "qa_gate";

export async function gateToken(password: string): Promise<string> {
  const bytes = new TextEncoder().encode(`qa-city-gate:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
