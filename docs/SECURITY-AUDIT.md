# Security audit (2026-11-30)

Scope: this repository at the commit that contains this file. Static review plus automated tests; **no external penetration test**.

## Automated results
- `npm audit --omit=dev`: **0 vulnerabilities** (registry data of the audit date; re-run before deploying).
- No `eval`, `new Function`, `document.write` or `innerHTML`. One `dangerouslySetInnerHTML`: the JSON-LD block, whose content is `JSON.stringify` of site-owned configuration (no user input).
- All `target="_blank"` links carry `rel="noopener noreferrer"`.
- No hard-coded secrets. `RESEND_API_KEY`, `CONTACT_*` and `GITHUB_TOKEN` are read only in server code; none appears in `.next/static` (grep-verified on the production build).
- The browser makes **no third-party requests** on any persona page (asserted in `tests/e2e/opensource.spec.ts`); fonts are self-hosted.

## Response headers (all routes; tested in `tests/e2e/headers.spec.ts`)
`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, microphone, geolocation, payment, usb, motion sensors off), `Cross-Origin-Opener-Policy: same-origin`, `Strict-Transport-Security: max-age=31536000` (ignored over plain http), no `X-Powered-By`.
**CSP is report-only** (production builds): Next's inline bootstrap scripts need a nonce for a strict `script-src`, and nonces force dynamic rendering. The policy allows `'unsafe-inline'` for scripts and styles, so it is **not** an XSS defence yet; it does enforce-by-report frame-ancestors, object-src, base-uri, form-action and same-origin connections. There is no report endpoint, so nothing is transmitted. A test asserts zero violations on all three personas.

## Contact API (`/api/contact`; 8 tests in `tests/e2e/contact-api.spec.ts`)
Fixed in this audit: no content-type check, no body-size limit, unbounded rate-limit table keyed by a client header, no upstream timeout, no same-origin check. Now: `application/json` only (415), 16 KB cap before and after reading (413), same-origin `Origin` check (403), bounded table, 10 s upstream timeout (502), honeypot, server-side validation (422), honest 501 when unconfigured.
Remaining limits: the rate limiter is per instance and in memory, and `X-Forwarded-For` is only trustworthy behind a proxy you control; use a shared store and edge rate limiting in production. Requests without an `Origin` header (non-browser clients) are allowed and only rate limited.

## GitHub integration
Server-side only; username parsed from a strict `https://github.com/<user>` URL; 8 s timeout; redirects refused; responses parsed defensively (forks/archived/private/non-GitHub URLs dropped, numbers clamped). The optional `GITHUB_TOKEN` is sent only to `api.github.com` in an `Authorization` header. 8 unit tests. Any failure becomes a labelled empty state, never invented data. The live API response could not be exercised here (the sandbox blocks it); the parsers follow GitHub's documented shapes.

## Forest verifier (`scripts/forest`, not part of the website)
59 mock checks cover redirects, host allow-list, symlinks, exclusive `.part` creation, atomic reports and split/shared URLs; see `docs/FOREST-VERIFIER.md` for its own limits. It has never run against the live Poly Haven API.

## Not covered / recommended before launch
Real-device and screen-reader testing; Lighthouse; an enforced nonce-based CSP; shared-store rate limiting; dependency re-audit at deploy time; a review of the real personal content you add.
