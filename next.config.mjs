import { readFileSync } from "node:fs";

// Single source of truth shared with src/personas/registry.ts.
const { ids, default: defaultId, cookie } = JSON.parse(readFileSync(new URL("./src/personas/ids.json", import.meta.url), "utf8"));

/** "/" goes to the remembered persona (first-party cookie), else the default. 307, never cached as permanent. */
const personaRedirects = [
  ...ids.map((id) => ({ source: "/", has: [{ type: "cookie", key: cookie, value: id }], destination: `/${id}`, permanent: false })),
  { source: "/", destination: `/${defaultId}`, permanent: false },
];

/**
 * Baseline security headers. The CSP is REPORT-ONLY on purpose: Next's inline bootstrap scripts need a nonce for a strict
 * script-src, and nonces force dynamic rendering. Report-only lets violations show in the console without breaking pages.
 * There is no report endpoint, so nothing is sent anywhere. Enforcing frame/base/form/object rules is already done by real headers.
 */
const csp = [
  "default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self'",
  "connect-src 'self'", "worker-src 'self' blob:", "media-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
].join("; ");
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), accelerometer=(), gyroscope=(), magnetometer=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" }, // ignored over plain http; no includeSubDomains/preload on purpose
  ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy-Report-Only", value: csp }] : []),
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ["three"],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return personaRedirects;
  },
};
export default nextConfig;
