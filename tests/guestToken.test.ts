import { describe, expect, it } from "vitest";
import {
  buildGuestLink,
  generateGuestToken,
  guestTokensMatch,
  hashGuestToken,
} from "@/lib/guestToken";

describe("guestToken", () => {
  it("generates high-entropy, unique tokens", () => {
    const a = generateGuestToken();
    const b = generateGuestToken();
    expect(a).not.toEqual(b);
    expect(a.length).toBeGreaterThanOrEqual(32);
  });

  it("hashes deterministically", () => {
    const token = generateGuestToken();
    expect(hashGuestToken(token)).toEqual(hashGuestToken(token));
  });

  it("never stores the raw token as its own hash", () => {
    const token = generateGuestToken();
    expect(hashGuestToken(token)).not.toEqual(token);
  });

  it("matches equal hashes and rejects different ones", () => {
    const hashA = hashGuestToken(generateGuestToken());
    const hashB = hashGuestToken(generateGuestToken());
    expect(guestTokensMatch(hashA, hashA)).toBe(true);
    expect(guestTokensMatch(hashA, hashB)).toBe(false);
  });

  it("builds a guest link containing the raw token", () => {
    const token = generateGuestToken();
    const link = buildGuestLink(token);
    expect(link).toContain(`/guest/${token}`);
  });
});
