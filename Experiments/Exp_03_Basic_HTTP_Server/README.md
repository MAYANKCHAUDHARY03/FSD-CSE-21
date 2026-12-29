# Experiment 03: Basic HTTP Server

A minimal HTTP server built directly with Node.js' core `http` module (`PORT` defaults to `3003`).

## Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` / `HEAD` | `/` or `/hello` | Returns plain-text `Hello World`. |
| `GET` / `HEAD` | `/json` | Returns JSON payload including parsed `query` parameters. |
| `GET` / `HEAD` | `/health` | Returns `{ status: "ok", uptimeSeconds, timestamp }`. |
| `GET` / `HEAD` | `/status` | Returns `{ status: "ok", requestsServed, nodeVersion, uptimeSeconds }`. |
| Any other method | `*` | Returns `405 Method Not Allowed` with `Allow: GET, HEAD`. |
| Malformed URL/Host | `*` | Returns `400 Bad Request` JSON instead of throwing. |
| `GET` / `HEAD` | Unknown route | Returns `404 Not Found`. |

## Security Headers

- `X-Content-Type-Options: nosniff`
- `Cache-Control: no-store`
- `X-Experiment: Experiment-3`

## Run & Test

```bash
npm start
npm test
```

## Verified Observations (Node.js v24.14.1)

- `npm test` spins up `createServer()` on an ephemeral loopback port (`0`) and verifies all routes, query parsing, `HEAD` empty body, `404`, `405`, and response headers (1/1 integration suite passing).
- Graceful shutdown handlers are registered for `SIGINT` and `SIGTERM`.
