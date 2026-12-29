# Experiment 09: Student REST API (Express + Mongoose)

REST API for managing student records in MongoDB (`studentDB.students`, `PORT` defaults to `3009`).

## Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Lists available API endpoints. |
| `GET` | `/health` | Reports MongoDB connection readiness (`200` connected, `503` disconnected). |
| `POST` | `/students` | Validates, sanitizes, and creates a new student (`409` on duplicate `rollNo`/`email`). |
| `GET` | `/students` | Retrieves all students; supports `?branch=CSE`. |
| `GET` | `/students/:id` | Retrieves one student by MongoDB `ObjectId`. |
| `PUT` | `/students/:id` | Validates and updates allowed student fields. |
| `DELETE` | `/students/:id` | Deletes a student by `ObjectId`. |

## Security & Validation (`validators.js`)

- `pickStudentFields()` restricts writes to `name`, `rollNo`, `age`, `branch`, and `email` (prevents mass assignment).
- `normalizeStudentFields()` trims names and normalizes `branch` to uppercase and `email` to lowercase before validation.
- `validateStudentPayload()` checks positive integer `rollNo`, `age` in `1–120`, non-empty strings, and email format; `formatValidationError()` returns a consistent `{ success: false, message, errors }` JSON shape.

## Run & Test

```bash
npm install
npm start
npm test
```

## Verification Notes

- `npm test` ran directly on Node.js v24.14.1 and passed (`2/2`).
- Syntax checked with `node --check` on `validators.js` and `server.js`.
- Live Express/MongoDB execution was **not** performed in this environment because `mongod` and `node_modules` are not present locally.
