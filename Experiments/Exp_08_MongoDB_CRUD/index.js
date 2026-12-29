import { MongoClient } from "mongodb";
import {
  EXPERIMENT_SOURCE,
  INITIAL_STUDENTS,
  buildUpdatePayload,
  summarizeByBranch
} from "./data.js";

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
const DB_NAME = process.env.DB_NAME || "studentDB";
const COLLECTION_NAME = process.env.COLLECTION_NAME || "students";

async function runExperiment8() {
  const client = new MongoClient(MONGO_URI, {
    serverSelectionTimeoutMS: 5000
  });

  try {
    await client.connect();
    console.log("Connected to MongoDB at", MONGO_URI);

    const db = client.db(DB_NAME);
    const students = db.collection(COLLECTION_NAME);

    // Clean only records from previous runs of this experiment tag so re-runs stay deterministic
    await students.deleteMany({ source: EXPERIMENT_SOURCE });

    // 1. Insert 5 student records
    const insertResult = await students.insertMany(INITIAL_STUDENTS.map((s) => ({ ...s })));
    console.log(`\n1. Inserted ${insertResult.insertedCount} student records.`);

    // 2. Find all students older than 20
    const olderThan20 = await students
      .find({ age: { $gt: 20 }, source: EXPERIMENT_SOURCE })
      .sort({ rollNo: 1 })
      .toArray();
    console.log("\n2. Students older than 20:");
    console.table(olderThan20.map(({ rollNo, name, age, branch }) => ({ rollNo, name, age, branch })));

    // 3. Update a student's age using $set
    const updateResult = await students.updateOne(
      { rollNo: 201, source: EXPERIMENT_SOURCE },
      buildUpdatePayload({ age: 21 })
    );
    console.log(
      `\n3. Updated Zaid Khan's age to 21 using $set (matched: ${updateResult.matchedCount}, modified: ${updateResult.modifiedCount}).`
    );

    // 4. Delete one student
    const deleteResult = await students.deleteOne({ rollNo: 204, source: EXPERIMENT_SOURCE });
    console.log(`\n4. Deleted Rohan Mehta (deletedCount: ${deleteResult.deletedCount}).`);

    // 5. Branch aggregation summary
    const branchSummary = await students
      .aggregate([
        { $match: { source: EXPERIMENT_SOURCE } },
        {
          $group: {
            _id: "$branch",
            count: { $sum: 1 },
            avgAge: { $avg: "$age" }
          }
        },
        { $sort: { _id: 1 } }
      ])
      .toArray();
    console.log("\n5. Branch summary (aggregation):");
    console.table(
      branchSummary.map(({ _id, count, avgAge }) => ({
        branch: _id,
        count,
        avgAge: Number(avgAge.toFixed(2))
      }))
    );

    // Final state
    const remaining = await students
      .find({ source: EXPERIMENT_SOURCE })
      .sort({ rollNo: 1 })
      .toArray();
    console.log("\nFinal studentDB.students records (Exp 8):");
    console.table(remaining.map(({ rollNo, name, age, branch }) => ({ rollNo, name, age, branch })));
    console.log("\nLocal helper cross-check:");
    console.table(summarizeByBranch(remaining));
  } catch (error) {
    console.error("Experiment 8 error:", error.message);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

runExperiment8();
