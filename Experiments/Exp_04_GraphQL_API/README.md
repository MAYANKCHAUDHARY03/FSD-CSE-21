# Experiment 04: GraphQL API

A modular GraphQL API built with `express`, `express-graphql`, and `graphql` (`PORT` defaults to `3004`).

## Files

- `schema.js` — GraphQL SDL defining `Student`, `BranchStat`, `Query` (`hello`, `students`, `studentsByBranch`, `studentsBySemester`, `branchStats`, `studentCount`, `student`), and `Mutation` (`addStudent`, `updateStudent`, `deleteStudent`).
- `resolvers.js` — Pure resolver factory (`createResolvers`) and `validateStudentInput` helper (validates non-empty strings, semester range `1–8`, and rejects empty `updateStudent` mutations).
- `server.js` — Express app factory (`createApp`), `/health` endpoint, GraphiQL (disabled when `NODE_ENV=production`), and `customFormatErrorFn`.

## Sample Operations

```graphql
query {
  studentCount
  studentsByBranch(branch: "CSE") {
    id
    name
    semester
  }
}

mutation {
  addStudent(name: "Meera", branch: "ECE", semester: 4) {
    id
    name
    branch
  }
}
```

## Run & Test

```bash
npm install
npm start
npm test
```

## Verification Notes

- `npm test` ran directly on Node.js v24.14.1 without external dependencies and passed (`2/2`).
- Syntax verified via `node --check` on `schema.js`, `resolvers.js`, and `server.js`.
- Live HTTP execution of `/graphql` requires `npm install` (dependencies are not pre-installed in this workspace).
