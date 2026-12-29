# Experiment 02: File System CRUD Operations

Demonstrates asynchronous file system CRUD operations using Node.js `fs/promises` with path-traversal protection and structured helpers.

## Exported Helpers (`index.js`)

- `resolveSafePath(targetPath, baseDir)` — Prevents relative traversal outside `baseDir`.
- `createFile`, `readFile`, `appendToFile`, `replaceFileContent`, `deleteFile` — Core CRUD operations with string validation and clean `ENOENT` handling.
- `getFileInfo`, `listFiles`, `copyFile`, `exists`, `renameFile` — Metadata, sorted directory listing, existence checks, safe renaming, and copying.
- `readFile` also rejects directory targets with a clear `Cannot read directory as file` message instead of surfacing a raw `EISDIR` error.
- `writeJsonFile`, `readJsonFile` — JSON serialization/deserialization helpers with parse error context.

## Run & Test

```bash
npm start
npm test
```

## Verified Observations (Node.js v24.14.1)

- `npm start` creates `experiment2.txt` and `temp_record.txt`, appends and replaces content, deletes `temp_record.txt`, and lists `[ 'experiment2.txt' ]`.
- `npm test` runs all CRUD, JSON, and path-traversal checks inside isolated OS temp directories without modifying `data/experiment2.txt` (3/3 passing).
- Deleting a non-existent file returns `false` cleanly instead of throwing `ENOENT`, while reading a missing file throws a descriptive error.
