# State Lens — Phase 6 Final Security Audit Report

**Project:** State Lens
**Scope:** Client-side Next.js 16.4.6 / React 19.3.0 state machine visualizer
**Deployment target:** Vercel
**Auditor:** SecuritySkills (UnitOneAI)
**Date:** 2026-12-02

---

## Executive Summary

State Lens is a small, client-only application with no backend, no authentication, no paid APIs, and `localStorage` persistence. The attack surface is minimal. The codebase generally follows secure practices: schema validation is applied on load/read/import, malformed JSON is caught, no `dangerouslySetInnerHTML` is used, no hardcoded secrets exist, and security headers (CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, HSTS) are configured in `next.config.ts`.

No Critical findings were identified. The findings that remain are configuration/hygiene issues: CSP weaknesses (`unsafe-inline` for styles, missing `frame-ancestors`/reporting), plaintext `localStorage` storage, suspicious/non-existent dependency versions in `package.json`, and a missing `Permissions-Policy` header.

**Overall verdict: Proceed to deploy with the Low/Medium fixes applied.** None of the findings block deployment, but they should be remediated before or shortly after go-live.

---

## Findings

### F-01: CSP permits `unsafe-inline` for styles and lacks `frame-ancestors` / violation reporting

- **Severity:** Medium
- **CWE:** CWE-693 (Protection Mechanism Failure), CWE-16 (Configuration)
- **OWASP:** A05:2021 — Security Misconfiguration
- **File:** `next.config.ts:23-26`
- **Evidence:**
  ```js
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
   img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'"
  ```
  - `style-src 'self' 'unsafe-inline'` weakens the CSP; Tailwind's inline style attributes require it, but it opens a style-based injection vector.
  - No `frame-ancestors 'none'` (defense-in-depth alongside `X-Frame-Options: DENY`).
  - No `report-uri` / `report-to` directive, so CSP violations are not observable.
  - Missing `form-action`, `font-src`, `worker-src`, `child-src`.
- **Risk:** Style-injection XSS is possible if an attacker can inject inline styles; lack of reporting means CSP violations go undetected. Clickjacking is mitigated by `X-Frame-Options: DENY` but `frame-ancestors` is the modern CSP equivalent.
- **Remediation:**
  - Keep `script-src 'self'` (no `unsafe-inline` for scripts) — do not weaken it.
  - Add `frame-ancestors 'none'` and `form-action 'self'`.
  - Add `report-uri` or `report-to` endpoint for CSP violation monitoring.
  - Consider migrating Tailwind inline styles to a nonce-based or hashed approach to remove `unsafe-inline` from `style-src`.
  - Add `font-src 'self'` and `worker-src 'none'` (no web workers used).

### F-02: localStorage stores application data in plaintext, readable by any same-origin JavaScript

- **Severity:** Low
- **CWE:** CWE-312 (Cleartext Storage of Sensitive Information)
- **OWASP:** A04:2021 — Insecure Design / A02:2021 — Cryptographic Failures
- **File:** `src/lib/persistence.ts:108-130` (`save`), `src/components/theme-toggle/ThemeToggle.tsx:29`
- **Evidence:** State machine JSON (state labels, transition labels, coordinates, timestamps, `createdAt`/`updatedAt`) is written to `localStorage` under `state-lens:<id>` with no encryption. Theme preference is stored under `state-lens:theme`. `localStorage` is accessible to any script running on the same origin, including compromised third-party scripts or successful XSS payloads.
- **Risk:** Data is not sensitive (no PII, credentials, API keys, or payment data), so impact is limited to user-authored state machine content being readable/exfiltratable via XSS or malicious extensions.
- **Remediation:**
  - Accept plaintext `localStorage` for non-sensitive data (documented client-only app).
  - Do not store PII, credentials, tokens, or keys in `localStorage`.
  - Maintain strong CSP (F-01) to reduce XSS risk, which is the practical exfiltration path for `localStorage`.
  - Consider encrypting stored data with a user-supplied passphrase only if sensitivity requirements change.

### F-03: Suspicious / non-existent dependency versions in package.json (supply-chain / build risk)

- **Severity:** Medium
- **CWE:** CWE-829 (Inclusion of Functionality from Untrusted Control Sphere), CWE-1104 (Use of Unmaintained/Unresolvable Third-Party Components)
- **OWASP:** A06:2021 — Vulnerable and Outdated Components
- **File:** `package.json:19-21, 26, 30`
- **Evidence:**
  ```json
  "@babel/preset-env": "^8.1.4",
  "@babel/preset-react": "^8.0.1",
  "@babel/preset-typescript": "^8.0.7",
  "@types/jest": "^30.0.0",
  "babel-jest": "^30.5.2"
  ```
  - Babel has no version 8 (current is 7.x); `@babel/preset-*@8.x` will not resolve, indicating likely typos or dependency-confusion exposure.
  - `@types/jest@^30.0.0` does not exist (@types/jest tracks the 29.x line).
- **Risk:** If these resolve to a malicious package via typo-squatting or a future "8.0.0" release, a supply-chain compromise could introduce malicious code at build time. At minimum, `npm install`/`next build` may fail.
- **Remediation:**
  - Pin Babel presets to valid 7.x versions (e.g. `@babel/preset-env@^7.26.0`, `@babel/preset-react@^7.26.0`, `@babel/preset-typescript@^7.26.0`) or remove them if unused by the build.
  - Set `@types/jest` to `^29.0.0`; verify `babel-jest` against the installed Jest version.
  - Run `npm audit` and `npm install --package-lock-only` in CI; enable `overrides` or `package.json` `"packageManager"` pinning.
  - Consider `npm audit --production` as part of the pre-deploy gate.

### F-04: Missing Permissions-Policy response header

- **Severity:** Low
- **CWE:** CWE-693 (Protection Mechanism Failure)
- **OWASP:** A05:2021 — Security Misconfiguration
- **File:** `next.config.ts:17-46` (`headers()`)
- **Evidence:** The `headers()` function sets CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, and HSTS, but omits `Permissions-Policy`.
- **Risk:** Without `Permissions-Policy`, the browser defaults to allowing powerful features (camera, microphone, geolocation, payment, etc.). State Lens does not use these, but an explicit denylist reduces the attack surface if the origin is ever embedded or extended.
- **Remediation:** Add a restrictive `Permissions-Policy` header, e.g.:
  ```
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(),
                       usb=(), bluetooth=(), accelerometer=(), gyroscope=()
  ```

### F-05: Unbounded user-controlled label/name length (potential rendering DoS via import)

- **Severity:** Low
- **CWE:** CWE-400 (Uncontrolled Resource Consumption)
- **OWASP:** A04:2021 — Insecure Design
- **File:** `src/lib/persistence.ts:57-71` (`validateMachineShape`), `src/components/import-export/ImportExportPanel.tsx:43-48`
- **Evidence:** `validateMachineShape` validates types and structure but imposes no maximum length on `label`, `name`, or `id` strings. An imported machine could contain multi-megabyte strings that are rendered in `<StateNode>` / `<TransitionEdge>` / simulator buttons, potentially hanging the renderer.
- **Risk:** A malicious imported JSON could cause browser tab hang or excessive memory use during rendering. No data exfiltration.
- **Remediation:** Add length limits in `validateMachineShape` (e.g. `label`/`name`/`id` ≤ 256 chars, `Transition.label` ≤ 256 chars) and reject oversized imports with a clear error before calling `onSave`.

### F-06 (informational): Console storage errors may include the raw error object

- **Severity:** Informational
- **CWE:** CWE-200 (Information Exposure)
- **File:** `src/lib/persistence.ts:16-19` (`logStorageError`)
- **Evidence:** `console.error(`[state-lens:storage] ${operation} failed:`, error)` logs the full error object to the DevTools console.
- **Risk:** Errors are only written to the browser console (client-side), not to a server or the UI. No stack trace is leaked to end users. Low practical risk.
- **Remediation:** Sanitize/log only a safe message in production (e.g. omit the raw `error` object), or gate logging behind `process.env.NODE_ENV === 'development'`.

---

## Security Check Results (per audit scope)

| # | Check | Result |
|---|-------|--------|
| 1 | localStorage security — key `state-lens:<id>`, validation on load, schema completeness | PASS — `validateMachineShape` applied in `load()` (persistence.ts:138) and `readIndex()` via `isValidIndex` (persistence.ts:85-96). Malformed JSON handled by try/catch in `load`, `readIndex`, `save`, `remove`, `clear`. No sensitive data stored (no PII/creds). Plaintext storage noted in F-02. |
| 2 | XSS risks — user-controlled labels rendered in graph, `dangerouslySetInnerHTML`? | PASS — No `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, or `eval()` anywhere in `src/`. User-controlled `label` values are rendered as React text content (`StateNode.tsx:95`, `TransitionEdge.tsx:78`) and SVG `<text>` content, which React escapes. `aria-label` attributes are also escaped by React. |
| 3 | Input validation — `validateMachineShape` comprehensive? Applied in `load()` and `readIndex()`? Malformed JSON handling? | PASS — Type guard covers every field of `State`, `Transition`, and `StateMachine` (persistence.ts:33-71). Applied in `load()` (persistence.ts:138), `readIndex()` (persistence.ts:85-92 via `isValidIndex`), and Import/Export import path (ImportExportPanel.tsx:44). `JSON.parse` wrapped in try/catch in all three locations. |
| 4 | Hardcoded secrets/keys — `sk-`, `pk-`, `secret`, `apiKey`, etc. | PASS — No secrets in `src/`. Grep hits were limited to `package-lock.json` (`js-tokens`, a legitimate package) and unrelated external skill directories under `.agents/skills/external/`. No `.env` files exist. |
| 5 | Dependency vulnerabilities — `package.json` | PARTIAL — Core deps (`next@16.4.6`, `react@19.3.0`, `reactflow@^11.11.4`) are current. F-03 flags invalid/suspicious devDependency versions (`@babel/preset-*@8.x`, `@types/jest@^30.0.0`). Run `npm audit` pre-deploy. |
| 6 | Security headers / CSP — `next.config.ts` `headers()` | PASS — CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Strict-Transport-Security` all present. Weaknesses in F-01 (unsafe-inline styles, no frame-ancestors/reporting) and F-04 (no Permissions-Policy). |
| 7 | Error handling — stack trace leaks, empty catch blocks | PASS — No empty catch blocks; all catches log via `logStorageError` or set a generic UI error (`ImportExportPanel.tsx:49-51` shows 'Failed to parse machine file.'). No stack traces leaked to UI. F-06 notes console error object. |
| 8 | Import/export security — imported JSON validated with `validateMachineShape`? try/catch around `JSON.parse`? | PASS — Import path: `JSON.parse` in try/catch (ImportExportPanel.tsx:43-51), then `validateMachineShape(parsed)` before `onSave(parsed)` (ImportExportPanel.tsx:44-48). Export uses `URL.createObjectURL`/`revokeObjectURL` correctly (ImportExportPanel.tsx:25-32). |
| 9 | Data exposure — sensitive data in localStorage, URLs, console logs | PASS — No PII, credentials, or keys stored. localStorage holds only user-authored machine data + theme. No data in URLs. Console only logs storage operation failures (F-06). `metadataBase` in `layout.tsx:16` uses a hardcoded fallback domain `https://statelens.app` (non-sensitive config). |

---

## Deployment Security Readiness

**Deployment security readiness: YES** (with Low/Medium fixes applied before or shortly after go-live).

There are no Critical or High findings. The application is client-side only, has no backend or auth to compromise, validates all untrusted input, and sets a baseline of security headers. The remaining items are hardening/defense-in-depth issues.

---

## Recommendation

**Proceed to deploy, with the following remediation strongly recommended prior to go-live:**

1. **F-03 (Medium):** Correct the invalid dependency versions in `package.json` and verify `npm install` / `next build` succeed. Run `npm audit` and fix any actionable advisories.
2. **F-01 (Medium):** Harden the CSP — add `frame-ancestors 'none'`, `form-action 'self'`, a `report-uri`/`report-to` endpoint, and `font-src`/`worker-src` directives. Plan removal of `unsafe-inline` from `style-src`.
3. **F-04 (Low):** Add a restrictive `Permissions-Policy` header.
4. **F-02 (Low):** Document that `localStorage` holds plaintext, non-sensitive data; do not add PII/credentials.
5. **F-05 (Low):** Add string length limits to `validateMachineShape` to guard against rendering DoS via imported JSON.
6. **F-06 (Informational):** Sanitize console storage-error logging in production builds.

After fixes are applied, re-run `npm run lint` and `next build` to confirm no regressions, then deploy to Vercel.
