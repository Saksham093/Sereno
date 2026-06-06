# Sereno — Test Strategy

This document explains what is tested, why, and how it maps to the five
evaluation parameters: **code quality, security, efficiency, testing,
accessibility**.

## Philosophy

The backend `Router::dispatch()` is a **pure function** of
`(method, action, input, token)` returning `[status, payload]`. It performs no
`echo`, sets no headers, and never reads superglobals. That single design
choice is what makes the whole API testable without a web server, mocks, or a
running database file — every test builds an in-memory SQLite stack and calls
`dispatch()` directly.

The frontend mirrors this: all derived analytics live in pure helpers
(`SerenoStore.derive.*`) and all networking lives in one `SerenoApi` object with
an injectable `fetch`. Both are exercised in Node with no browser.

## What we test

### PHP — `tests/php/` (23 tests)

**AuthTest** — registration, login, and session security:
- token + user returned on register; password is hashed (never stored plain)
  and verifies via `password_verify`
- duplicate email rejected (409)
- wrong password and unknown email return the **same** generic error — no user
  enumeration
- weak/short passwords and malformed emails rejected (422)
- protected routes reject missing/invalid tokens (401)
- logout invalidates the token

**ApiTest** — data operations, isolation, and AI safety:
- mood/journal/contact round-trips through create → list → delete
- mood score range enforced (0, 6, 99, -1 all rejected)
- empty journal text and malformed phone rejected
- **user isolation**: a second account cannot see or delete the first
  account's rows (the core multi-tenant security guarantee)
- profile persists and re-hydrates
- chat stores both turns; **crisis messages are flagged** and the safe reply
  contains the helpline number
- SQL-injection string in the email field is treated as ordinary invalid
  input, and the table survives (proves parameterised queries)
- `AiClient::isCrisis()` unit-tested directly

### JavaScript — `tests/js/` (15 tests)

**derive.test.js** (9) — the analytics users see on the Home and Me screens:
- streak counts consecutive days (incl. today), is 0 when empty, breaks on gaps
- `last7` always returns 7 buckets and averages multiple same-day entries
- `topTriggers` ranks by frequency and tolerates missing `triggers`
- `todayMood` finds / fails to find correctly

**api.test.js** (6) — the network client contract:
- register persists the returned token
- authorized calls attach `Authorization: Bearer <token>`
- GET requests use GET and omit the body
- server `error` strings are surfaced to the UI
- a 401 response clears the stored token (auto sign-out on expiry)
- action names are URL-encoded

## How to run

```bash
# PHP (on your machine, with PHPUnit installed via composer)
composer install
composer test                # or: ./vendor/bin/phpunit

# JavaScript
npm test                     # runs both node test files
```

The repo also ships zero-dependency runners (used in CI demos) so the tests can
prove themselves without PHPUnit/Vitest installed:

```bash
php tests/run_php.php
node tests/js/derive.test.js && node tests/js/api.test.js
```

## Coverage of the evaluation parameters

| Parameter | How it is addressed | Evidence |
|---|---|---|
| **Code quality** | `strict_types`, small single-responsibility classes, PSR-4, no global state in the router, consistent naming. | `api/src/*` |
| **Security** | Prepared statements everywhere, bcrypt/argon hashing, enumeration-safe login, per-user row scoping, session expiry + purge, input validation, rate limiting, security headers, DB outside web root via `.htaccess`, AI key server-side only. | `AuthTest`, `ApiTest::testUsersCannotSeeEachOthersData`, `testSqlInjectionInEmailIsHarmless` |
| **Efficiency** | Indexed queries (`idx_*`), `LIMIT` on every list, WAL mode, single-file SQLite suited to shared hosting, cache-first PWA shell. | `Database::migrate()`, `Repository` |
| **Testing** | Pure dispatch + injectable fetch → 38 fast tests, no network, deterministic AI fallback. | this document |
| **Accessibility** | Semantic labels, `role="alert"` on errors, `aria-pressed` on toggles, focus-visible rings, `prefers-reduced-motion` support, 44px+ touch targets, color contrast in the warm palette. | `auth.jsx`, `styles.css`, `onboarding.jsx` |

## Known limitations / next steps

- The rate limiter uses a temp-file token bucket — fine for shared hosting, but
  a Redis/APCu backend would scale better.
- Chat history sent to the model is capped at 8 turns for latency/cost; a
  summarisation step could extend effective memory.
- Notifications (the "plan things and remind me" idea) need Web Push + a cron
  job on Hostinger; the schema and service worker are ready, the push wiring is
  the remaining piece.
