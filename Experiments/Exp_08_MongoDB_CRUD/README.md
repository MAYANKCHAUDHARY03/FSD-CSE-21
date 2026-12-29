# Experiment 08: MongoDB CRUD Operations

Demonstrates idempotent insert, query, `$set` update, delete, and `$group` branch aggregation on `studentDB.students` using both the Node.js MongoDB driver and `mongosh`.

## Files

- `data.js` — Shared seed dataset (`INITIAL_STUDENTS`) and pure helpers (`filterOlderThan`, `filterByAgeRange`, `buildUpdatePayload`, `summarizeByBranch`).
- `index.js` — Node.js MongoDB driver script (tags records with `source: "exp8"`, runs CRUD + branch aggregation, and prints a local `summarizeByBranch` cross-check).
- `mongosh_commands.js` — Equivalent `mongosh` script (tags records with `source: "exp8_mongosh"`, safe to re-run).

## Run & Test

```bash
npm install
npm start
# Or via mongosh:
mongosh --file mongosh_commands.js
# Unit tests for dataset/helpers:
npm test
```

## Verification Notes

- `npm test` ran directly on Node.js v24.14.1 and passed (`3/3`).
- Syntax verified via `node --check` on `data.js`, `index.js`, and `mongosh_commands.js`.
- Live MongoDB / `mongosh` execution was **not** performed in this environment because `mongod` and `mongosh` are not installed locally.
