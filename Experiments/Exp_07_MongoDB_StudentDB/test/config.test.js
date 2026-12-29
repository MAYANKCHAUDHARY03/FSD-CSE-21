import test from "node:test";
import assert from "node:assert/strict";
import { resolveDbConfig, STUDENT_VALIDATOR } from "../config.js";

test("resolveDbConfig uses defaults and validates env overrides", () => {
  assert.deepEqual(resolveDbConfig({}), {
    uri: "mongodb://127.0.0.1:27017",
    dbName: "studentDB",
    collectionName: "students"
  });

  assert.deepEqual(
    resolveDbConfig({
      MONGO_URI: "mongodb+srv://cluster.example.com",
      DB_NAME: "collegeDB",
      COLLECTION_NAME: "learners"
    }),
    {
      uri: "mongodb+srv://cluster.example.com",
      dbName: "collegeDB",
      collectionName: "learners"
    }
  );
});

test("resolveDbConfig rejects invalid URIs and names", () => {
  assert.throws(() => resolveDbConfig({ MONGO_URI: "http://localhost:27017" }), /MONGO_URI/);
  assert.throws(() => resolveDbConfig({ DB_NAME: "bad db" }), /DB_NAME/);
  assert.throws(() => resolveDbConfig({ COLLECTION_NAME: "system.users" }), /COLLECTION_NAME/);
});

test("STUDENT_VALIDATOR requires name and rollNo", () => {
  assert.deepEqual(STUDENT_VALIDATOR.$jsonSchema.required, ["name", "rollNo"]);
});
