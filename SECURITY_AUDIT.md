# Security Audit

**Date:** 2026-12-05  
**Status:** **NOT APPROVED for production yet** — repository checks pass, but the live Spotify login returned a redirect URI mismatch, and Last.fm's production API key/profile flow has not been configured or verified.

## Executive summary

The application is a client-side React/Vite app. It has no application backend, database, server-side session, or cookie-based authentication in this repository. Spotify access uses Authorization Code with PKCE and read-only scopes. Last.fm reads a user's public top tracks by username and does not use Last.fm account authentication.

Two issues were found and corrected:

1. A moderate `i18next` dependency advisory (GHSA-6jcc-5g8w-32mx).
2. An unnecessary copy of the Spotify access token in `sessionStorage`.

After the fixes, the dependency audit, unit tests, and production build pass. This does **not** establish that the deployed system is secure: no production domain or hosting configuration was available to verify, and no live Spotify authorization or dynamic application scan was run.

## Findings

| # | Severity | File | Lines | Vulnerability | Status |
|---|----------|------|-------|---------------|--------|
| 1 | 🟡 MEDIUM | `package.json` | 14 | `i18next` versions below 26.3.4 are affected by deep-extend recursion into inherited built-ins, which may corrupt shared built-ins and cause denial of service. | Fixed: dependency range raised to `^26.3.4`; lockfile resolves `26.7.2`. |
| 2 | ⚪ LOW | `src/services/spotify.ts` | 65 (before fix) | The Spotify access token was unnecessarily written to `sessionStorage`, where any same-origin script could read it if an XSS or compromised script were present. | Fixed: access token is returned in memory only; a regression test asserts it is not stored. |

### Safe reproduction

- Finding 1: run `npm audit` with the original lockfile. It reported GHSA-6jcc-5g8w-32mx for `i18next`; after updating, `npm audit` reports zero vulnerabilities.
- Finding 2: in an authorized local Spotify login, inspect DevTools **Application → Session Storage**. Before the fix, `spotify_access_token` was present after code exchange. After the fix, it should not be present. The OAuth verifier remains in session storage temporarily to complete the PKCE exchange.

No exploit payload was run. The dependency advisory was verified with the package manager, and token-storage behavior was verified with a regression test.

## Corrections made

- Updated `i18next` from `^25.6.0` to `^26.3.4`; npm resolved `26.7.2` and updated `package-lock.json`.
- Removed persistence of `spotify_access_token` from `sessionStorage`. The token is passed directly to the profile-fetch operation.
- Added `src/services/spotify.test.ts` to ensure code exchange does not persist the access token.

## Security controls reviewed

| Area | Result | Evidence / limitation |
|------|--------|-----------------------|
| Spotify authentication | **Failed live check / partially verified** | PKCE S256 is used in `src/services/spotify.ts`. A live login attempt returned `redirect_uri: Not matching configuration`; the Vercel value and Spotify allowlist still need to be compared exactly. |
| Authorization and scopes | **Partially verified** | The app requests `user-top-read` and `user-read-recently-played`. Spotify dashboard access mode and production redirect allowlist were not available for inspection. |
| Token and credential handling | **Improved; partially verified** | The Spotify access token is no longer persisted. `.env` is ignored by Git and is not tracked. `VITE_LASTFM_API_KEY` is a public read-only API key exposed to the browser by design; it is not an API secret. Production environment variables were not inspected. |
| XSS | **Not dynamically verified** | No browser-based XSS/DAST scan was run. The dependency advisory was fixed, but no claim of XSS immunity is made. |
| CSRF | **Partially verified** | There is no cookie-backed application session or state-changing backend endpoint. PKCE is present; live callback/CSRF testing was not run. |
| SQL injection | **Not applicable to this repository** | No database or SQL access exists in the app code. |
| SSRF | **Not applicable to this repository** | No server-side request feature exists. Browser requests target Spotify endpoints; no user-controlled server-side URL fetch was identified by the static review. |
| CORS | **Partially verified** | Last.fm returned `Access-Control-Allow-Origin: *` for an invalid-key API request. A successful authenticated-by-key profile request was not run. Spotify controls its API CORS behavior. No app API exists. |
| Security headers | **Pending** | No production host configuration or response-header scan was available. CSP, HSTS, frame protections, and other headers must be verified on the deployed domain. |
| Cookies and sessions | **Not applicable / partially verified** | No app cookies or server sessions are used. The PKCE verifier is kept in session storage for the redirect flow. |
| Input validation | **Partially verified** | Last.fm usernames are trimmed, length-limited in the UI, and passed as encoded query parameters to a fixed HTTPS endpoint. External response parsing has focused unit tests; hostile responses were not fuzzed. |
| Rate limiting and abuse | **Pending / platform-managed** | There is no app backend to rate-limit. The Last.fm lookup happens only after form submission. Spotify quotas and Last.fm rate-limit behavior were not load-tested. |
| Dependencies | **Passed after fix** | `npm audit` reports zero known vulnerabilities. This does not assess malicious packages or future advisories. |
| Sensitive information | **Partially verified** | `.env` is ignored and not tracked; `.env.example` contains placeholders. The Last.fm API key is public by design and must not be confused with an API secret. A production Last.fm key has not been configured. |
| External services | **Partially verified** | Spotify and Last.fm endpoints use HTTPS and are hard-coded. Last.fm's public top-track method needs an API key but not user authentication. Wikimedia-hosted images are external; privacy/network behavior was not fully inspected. |
| Results access and privacy | **Partially verified** | The app computes results client-side and has no server-side result store. Sharing behavior, legal basis, privacy notice completeness, retention, and data-subject workflows were not independently tested or legally assessed. |
| LGPD | **Not verified** | This technical repository review cannot determine controller obligations, legal basis, notices, consent requirements, or Spotify/platform responsibilities. Obtain an appropriate privacy/legal review before public launch. |

## Tests and evidence

Executed after the fixes:

- `npm audit` — passed; **0 vulnerabilities**.
- `npm test` — passed; **3 test files, 10 tests**.
- `npm run build` — passed; TypeScript check and Vite production build completed.
- `npm ls i18next` — confirmed `i18next@26.7.2`.
- Git ignore/tracking check — `.env` is ignored and not tracked.
- Last.fm API CORS probe — an invalid-key response included `Access-Control-Allow-Origin: *`; this does not verify successful profile retrieval.

The build emitted a Tailwind warning that no utility classes were detected. This is not a security finding. `npm install` also warned that the `esbuild` install script is not covered by the current npm `allowScripts` approval list; dependency install-script policy was not otherwise assessed.

## Pending checks and residual risks

- Configure and verify the production Spotify Redirect URI and allowed users in Spotify Developer Dashboard.
- Configure production environment variables securely in the hosting provider; do not commit `.env`.
- Add `VITE_LASTFM_API_KEY` to the production hosting environment and test with a real public Last.fm profile. The key is visible in the frontend bundle and should be treated as public.
- Resolve the live Spotify `redirect_uri` mismatch by ensuring the Vercel environment variable and Spotify Developer Dashboard URI are identical.
- Verify HTTPS, CSP, HSTS, frame protections, referrer policy, and other security headers on the real deployed domain.
- Run the Spotify login and callback end-to-end over HTTPS, including denial, expired/invalid code, and token/API failure cases.
- Run a dynamic security scan against the deployed app and review browser network/storage behavior.
- Review the privacy notice and LGPD requirements for the actual operator, users, and deployment.
- Re-run `npm audit` and tests at release time; advisories can change.

## Production approval checklist

- [x] No known npm audit advisories after dependency update.
- [x] Regression test ensures the Spotify access token is not persisted.
- [x] Last.fm public-profile parsing and API error handling have regression tests.
- [x] Unit tests pass.
- [x] Production build passes.
- [x] Local `.env` is excluded from Git.
- [ ] Production Spotify Redirect URI is registered and verified.
- [ ] Production environment variables are configured and verified.
- [ ] Production security headers and HTTPS are verified on the live domain.
- [ ] Live Spotify OAuth flow and failure paths are tested.
- [ ] Dynamic security scan is completed.
- [ ] Privacy notice and LGPD obligations are reviewed.

**Decision:** Do not treat this report as production security approval until all pending checks above are completed.

## Reference

- [OWASP ASVS 5.0.0](https://owasp.org/www-project-application-security-verification-standard/)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP API Security Top 10](https://owasp.org/www-project-api-security/)
- [GHSA-6jcc-5g8w-32mx](https://github.com/advisories/GHSA-6jcc-5g8w-32mx)
