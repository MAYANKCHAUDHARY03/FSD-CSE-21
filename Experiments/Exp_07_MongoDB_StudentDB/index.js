import { MongoClient } from "mongodb";
import { resolveDbConfig, STUDENT_VALIDATOR } from "./config.js";

async function createStudentDatabase() {
  const { uri, dbName, collectionName, serverSelectionTimeoutMS } = resolveDbConfig();
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS
  });

  try {
    await client.connect();
    console.log("Connected to MongoDB successfully.");

    const database = client.db(dbName);
    const existingCollections = await database
      .listCollections({ name: collectionName }, { nameOnly: true })
      .toArray();

    if (existingCollections.length === 0) {
      await database.createCollection(collectionName, {
        validator: STUDENT_VALIDATOR,
        validationLevel: "moderate"
      });
      console.log(`Collection "${collectionName}" created with $jsonSchema validator.`);
    } else {
      console.log(`Collection "${collectionName}" already exists.`);
    }

    const students = database.collection(collectionName);
    await students.createIndex(
      { rollNo: 1 },
      { name: "idx_students_rollNo_unique", unique: true, sparse: true }
    );
    console.log('Ensured sparse unique index "idx_students_rollNo_unique" on rollNo.');

    console.log(`Database: ${dbName}`);
    const collections = await database.listCollections().toArray();
    console.log("Collections:", collections.map(item => item.name));
  } catch (error) {
    console.error("MongoDB setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

createStudentDatabase();
