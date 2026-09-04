import "server-only";
import { randomBytes, createHash, timingSafeEqual } from "node:crypto";

/**
 * Guests never authenticate - they hold a capability link instead
 * (section 21/24 of the spec). The raw token lives only in the URL that is
 * shared with the guest; the database stores nothing but a SHA-256 hash, so
 * a database leak alone can never be used to impersonate a guest.
 */

const TOKEN_BYTES = 32; // 256 bits of entropy, base64url-encoded

export function generateGuestToken(): string {
  return randomBytes(TOKEN_BYTES).toString("base64url");
}

export function hashGuestToken(rawToken: string): string {
  return createHash("sha256").update(rawToken, "utf8").digest("hex");
}

export function guestTokensMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function buildGuestLink(rawToken: string): string {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return `${base}/guest/${rawToken}`;
}
