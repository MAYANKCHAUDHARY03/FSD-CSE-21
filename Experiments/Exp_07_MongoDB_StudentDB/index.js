import { MongoClient } from "mongodb";

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
const DB_NAME = process.env.DB_NAME || "studentDB";
const COLLECTION_NAME = process.env.COLLECTION_NAME || "students";

const STUDENT_VALIDATOR = {
  $jsonSchema: {
    bsonType: "object",
    required: ["name", "rollNo"],
    properties: {
      name: { bsonType: "string", description: "must be a string and is required" },
      rollNo: { bsonType: "int", description: "must be an integer and is required" },
      age: { bsonType: "int", minimum: 1, description: "must be a positive integer if set" },
      branch: { bsonType: "string", description: "must be a string if set" },
      email: { bsonType: "string", description: "must be a string if set" }
    }
  }
};

async function createStudentDatabase() {
  const client = new MongoClient(MONGO_URI, {
    serverSelectionTimeoutMS: 5000
  });

  try {
    await client.connect();
    console.log("Connected to MongoDB successfully.");

    const database = client.db(DB_NAME);
    const existingCollections = await database
      .listCollections({ name: COLLECTION_NAME }, { nameOnly: true })
      .toArray();

    if (existingCollections.length === 0) {
      await database.createCollection(COLLECTION_NAME, {
        validator: STUDENT_VALIDATOR,
        validationLevel: "moderate"
      });
      console.log(`Collection "${COLLECTION_NAME}" created with $jsonSchema validator.`);
    } else {
      console.log(`Collection "${COLLECTION_NAME}" already exists.`);
    }

    const students = database.collection(COLLECTION_NAME);
    await students.createIndex(
      { rollNo: 1 },
      { name: "idx_students_rollNo_unique", unique: true, sparse: true }
    );
    console.log('Ensured sparse unique index "idx_students_rollNo_unique" on rollNo.');

    console.log(`Database: ${DB_NAME}`);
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
