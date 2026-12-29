# Student REST API (Express + MongoDB)

Experiment 10 — FSD Workshop-I (`25VA351`). A clean, modular Express.js and MongoDB REST API structured for GitHub version control.

## Folder Structure

```text
Assignment_10/
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── src/
    ├── app.js
    ├── server.js
    ├── config/
    │   └── db.js
    ├── controllers/
    │   └── studentController.js
    ├── models/
    │   └── Student.js
    └── routes/
        └── studentRoutes.js
```

## Prerequisites

- Node.js 18+
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas connection string)

## Setup & Run

```bash
npm install
cp .env.example .env
npm start
```

## API Endpoints

| Method | Endpoint        | Description                                               |
| ------ | --------------- | --------------------------------------------------------- |
| GET    | `/health`       | Health check                                              |
| GET    | `/students`     | Get students (`?branch=CSE&page=1&limit=20&sortBy=rollNo&sortOrder=asc`) |
| GET    | `/students/:id` | Get a single student by ID                                |
| POST   | `/students`     | Create a new student (`409` on duplicate rollNo or email) |
| PUT    | `/students/:id` | Update allowed student fields by ID                       |
| DELETE | `/students/:id` | Delete a student by ID                                    |

## Error Handling & Safety

- Request bodies are filtered through `pickAllowedFields()` and sort fields are allowlisted via `buildSortOption()` (`name`, `rollNo`, `age`, `branch`, `createdAt`) in `src/utils/queryHelpers.js`.
- Centralized middleware in `src/app.js` maps `ValidationError` and `CastError` to `400`, duplicate key (`11000`) to `409`, and hides internal error messages when `NODE_ENV=production`.
- Graceful shutdown closes the HTTP server and calls `disconnectDB()` on `SIGINT`/`SIGTERM`.

## Verification Notes

- `npm test` ran directly on Node.js v24.14.1 and passed (`3/3`), verifying `pickAllowedFields`, `parsePagination`, and `buildStudentFilter`.
- Syntax checked with `node --check` on all source files under `src/`.
- Live Express/MongoDB execution was **not** performed in this environment because `mongod` and `node_modules` are not present locally.

## Pushing to GitHub

```bash
git status
git add .
git commit -m "feat: add clean Express + MongoDB student REST API"
git remote add origin https://github.com/<your-username>/<your-repo>.git
git branch -M main
git push -u origin main
```
