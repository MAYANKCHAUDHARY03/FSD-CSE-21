# Experiment 7: Create MongoDB Database and Collection

Create a MongoDB database named `studentDB` and a collection named `students`.

## Requirements

- MongoDB Community Server running locally, or a MongoDB Atlas connection string.
- Node.js and npm.

## Run with local MongoDB

```bash
npm install
npm start
```

By default, the script connects to `mongodb://127.0.0.1:27017`.

## Run with MongoDB Atlas

Set the `MONGO_URI` environment variable to your Atlas connection string, then run `npm start`.

PowerShell:

```powershell
$env:MONGO_URI="your-mongodb-connection-string"
npm start
```

The script creates the `students` collection if it does not already exist using a `$jsonSchema` validator (`validationLevel: "moderate"`, requiring `name` and `rollNo`) and ensures a sparse unique index (`idx_students_rollNo_unique`) on `rollNo`. It is safe to run again without recreating an existing collection.

## Environment Variables

Copy `.env.example` to `.env` (or export variables directly):

- `MONGO_URI` (default: `mongodb://127.0.0.1:27017`)
- `DB_NAME` (default: `studentDB`)
- `COLLECTION_NAME` (default: `students`)
- `MONGO_TIMEOUT_MS` (default: `5000`, valid range `1000`–`60000`)

## Verification Notes

- `npm test` ran directly on Node.js v24.14.1 and passed (`3/3`), verifying `resolveDbConfig()` and `STUDENT_VALIDATOR`.
- Syntax checked with `node --check`.
- Live MongoDB connection was **not** executed in this environment because `mongod` is not installed locally.
