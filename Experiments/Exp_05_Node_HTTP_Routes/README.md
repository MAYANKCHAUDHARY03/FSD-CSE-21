# Experiment 05: Node.js HTTP Routes

Framework-free REST API built with Node.js' core `http` module (`PORT` defaults to `3005`).

## Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Lists available API endpoints. |
| `GET` | `/health` | Returns server status and item count. |
| `GET` | `/items` | Lists items; supports `?completed=true\|false` and `?search=<term>`. |
| `GET` | `/items/stats` | Returns `{ total, completed, pending }` counts. |
| `GET` | `/items/:id` | Fetches a single item by positive integer ID. |
| `POST` | `/items` | Creates a new item (`title` required). |
| `PUT` | `/items/:id` | Replaces item fields (`title` required, `completed` boolean). |
| `PATCH` | `/items/:id` | Partially updates `title` and/or `completed`. |
| `DELETE` | `/items/:id` | Deletes an item and returns the removed record. |

## Error Handling

- `400 Bad Request` — Invalid JSON body, non-integer item ID, invalid query filter, empty `PUT`/`PATCH` payload, or invalid field types.
- `404 Not Found` — Unknown route or missing item ID.
- `413 Payload Too Large` — Request body exceeds 1 MB (stream is destroyed immediately).

## Run & Test

```bash
npm start
npm test
```

## Verified Observations (Node.js v24.14.1)

- `npm test` runs an end-to-end integration test against `createServer()` on an ephemeral loopback port and verifies CRUD, filtering, `PATCH`, `PUT` validation, invalid IDs, and malformed JSON (`1/1` passing).
