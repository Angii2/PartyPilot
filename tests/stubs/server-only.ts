// Test-only stub: the real "server-only" package throws unconditionally
// outside Next.js's "react-server" resolve condition, which would break
// every test importing server-only modules. Next.js itself never sees this
// file - only vitest.config.ts aliases to it.
export {};
