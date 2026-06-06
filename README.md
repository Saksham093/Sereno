# Sereno

A warm, private wellbeing companion for students through board exams,
competitive entrance tests (NEET, JEE, CUET, CAT, GATE, UPSC), and result
season. Track mood, reflect, breathe, talk to an empathetic AI companion, and
keep emergency support one tap away.

> "You are more than a result."

## What's inside

```
sereno/
├── index.html              # app entry (loads React via CDN + Babel)
├── manifest.webmanifest    # PWA install metadata
├── sw.js                   # service worker (offline shell)
├── styles.css              # warm design system + responsive layout
├── store.js                # client state (local-first), mirrors DB schema
├── *.jsx                   # screens: auth, onboarding, home, calm,
│                           #   companion, journal, insights, app
├── js/
│   ├── api.js              # typed client for the PHP API
│   └── sync.js             # optimistic local→server sync layer
├── assets/                 # lotus mark, favicon, welcome art
├── api/                    # PHP + SQLite backend
│   ├── index.php           # single front controller
│   ├── src/                # Database, Validator, Repository, Auth,
│   │                       #   AiClient, Router
│   └── data/               # SQLite file lives here (blocked from web)
└── tests/
    ├── php/                # 23 backend tests
    ├── js/                 # 15 frontend tests
    └── run_php.php         # zero-dependency PHP runner
```

## Architecture

- **Frontend**: React 18 (via CDN + Babel standalone, no build step needed),
  a warm Newsreader/Hanken Grotesk type system, and a state store that is
  local-first for instant, offline-tolerant UX.
- **Sync**: every mutation updates local state immediately, then mirrors to the
  PHP API in the background; on load, an authenticated session hydrates from
  `/bootstrap`. Server-assigned ids are reconciled back into local rows.
- **Backend**: PHP 8.1+ with PDO/SQLite. One front controller dispatches to a
  pure `Router`. The Anthropic API key lives **only** on the server — the
  browser never sees it.
- **Responsive**: a phone frame on mobile expands to a full-width dashboard
  with a side rail at ≥900px (so it isn't locked to phone size).

## Run locally

```bash
# 1. Serve the whole folder with PHP's built-in server
cd sereno
ANTHROPIC_API_KEY=sk-ant-... SERENO_DB_PATH=api/data/sereno.sqlite \
  php -S 127.0.0.1:8000

# 2. Open http://127.0.0.1:8000/index.html
```

Without an API key the AI companion still works using a built-in supportive
fallback, so the app never hard-breaks.

## Deploy to Hostinger (shared hosting)

1. Upload the entire `sereno/` folder into `public_html` (or a subfolder).
2. In hPanel → **Advanced → PHP Configuration**, ensure PHP 8.1+ with the
   `pdo_sqlite`, `curl`, and `mbstring` extensions enabled.
3. Set environment variables (hPanel → **Advanced → Environment Variables**, or
   a `.htaccess` `SetEnv`):
   - `ANTHROPIC_API_KEY` — your Claude API key (kept server-side)
   - `SERENO_DB_PATH` — e.g. `/home/uXXXX/domains/yourdomain/private/sereno.sqlite`
     (ideally **outside** `public_html`)
4. Make sure the DB directory is writable by PHP (`0750`). The bundled
   `api/data/.htaccess` and `api/.htaccess` block direct web access to any
   `.sqlite` file as a defense-in-depth measure.
5. Visit your domain. Register an account and you're in.

> If your frontend and API are on different origins, set `SERENO_ALLOW_ORIGIN`
> to your frontend URL to enable CORS. Same-origin (the default) needs nothing.

## Security highlights

- Passwords hashed with `password_hash` (bcrypt/argon).
- All SQL uses prepared statements — no string concatenation.
- Login is enumeration-safe (identical error for wrong password vs unknown
  email) and runs a constant-ish hash check.
- Every row is scoped by `user_id`; one account cannot read or delete another's
  data.
- Sessions expire (30 days) and expired rows are purged on each request.
- Per-IP rate limiting (tighter on auth endpoints).
- Security headers: `X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`.
- The AI key is never sent to the browser.

## Tests

```bash
composer test     # PHPUnit (23 backend tests)
npm test          # Node (15 frontend tests)
```

See `TEST_STRATEGY.md` for the full breakdown.

## Accessibility

Semantic form labels, `role="alert"` errors, `aria-pressed` toggles,
focus-visible rings, `prefers-reduced-motion` support, generous touch targets,
and a calm high-contrast palette.

## Crisis safety

Messages suggesting self-harm are detected server-side; the companion responds
with warmth and surfaces the Tele-MANAS helpline (14416). The Emergency screen
lists Indian support lines and lets a student save a trusted contact. This is a
supportive tool, **not** a substitute for professional care — and the UI says so.
