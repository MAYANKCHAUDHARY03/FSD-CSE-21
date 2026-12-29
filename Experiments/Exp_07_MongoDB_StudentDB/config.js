export const STUDENT_VALIDATOR = {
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

export function resolveDbConfig(env = process.env) {
  const uri = (env.MONGO_URI || "mongodb://127.0.0.1:27017").trim();
  if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) {
    throw new Error("MONGO_URI must start with mongodb:// or mongodb+srv://");
  }

  const dbName = (env.DB_NAME || "studentDB").trim();
  const collectionName = (env.COLLECTION_NAME || "students").trim();

  if (!dbName || /[\s/\\."$]/.test(dbName)) {
    throw new Error(`Invalid DB_NAME: "${dbName}"`);
  }
  if (!collectionName || collectionName.startsWith("system.") || collectionName.includes("$")) {
    throw new Error(`Invalid COLLECTION_NAME: "${collectionName}"`);
  }

  const timeoutRaw = env.MONGO_TIMEOUT_MS;
  let serverSelectionTimeoutMS = 5000;
  if (timeoutRaw !== undefined && String(timeoutRaw).trim() !== "") {
    const parsed = Number(timeoutRaw);
    if (!Number.isInteger(parsed) || parsed < 1000 || parsed > 60000) {
      throw new Error("MONGO_TIMEOUT_MS must be an integer between 1000 and 60000");
    }
    serverSelectionTimeoutMS = parsed;
  }

  return { uri, dbName, collectionName, serverSelectionTimeoutMS };
}
