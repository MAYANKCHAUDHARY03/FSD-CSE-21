# Experiment 6: Express.js Server with HTML Pages

Create an Express.js server that uses Node.js' `fs` module to read and serve separate HTML files.

## Routes

| Route | HTML file |
|---|---|
| `/` | `pages/index.html` |
| `/about` | `pages/about.html` |
| `/contact` | `pages/contact.html` |
| `/health` | JSON status and cache flag |

## Architecture

- **`pageLoader.js`** — Resolves HTML files safely inside `pages/` (blocks traversal), uses `fs.promises.readFile()`, generates SHA-256 `ETag` values (`computeEtag`), lists HTML pages (`listAvailablePages`), and supports optional in-memory caching (`useCache: true` when `NODE_ENV=production`).
- **`server.js`** — Exposes `createApp()`, sets `X-Content-Type-Options: nosniff` and `ETag`, returns `304 Not Modified` on matching `If-None-Match`, and guards `app.listen()` with `require.main === module`.
- **`pages/*.html`** — Semantic HTML5 landmarks (`<header>`, `<main>`, `<footer>`) with `aria-current="page"` navigation.

## Run & Test

```bash
npm install
npm start
npm test
```

Open http://localhost:3006 in your browser.

## Verification Notes

- `npm test` ran directly on Node.js v24.14.1 and passed (`3/3`), verifying traversal protection, landmark markup across all pages, and cache hit/clear behavior.
- Live Express HTTP server execution requires `npm install` (`express` is not pre-installed in this workspace).
