// Run with: mongosh --file mongosh_commands.js
const dbRef = db.getSiblingDB("studentDB");
const TAG = "exp8_mongosh";

// Clean previous runs of this script so re-runs stay deterministic
dbRef.students.deleteMany({ source: TAG });

// 1. Insert 5 student records
dbRef.students.insertMany([
  { rollNo: 301, name: "Zaid Khan", age: 20, branch: "CSE", source: TAG },
  { rollNo: 302, name: "Aarav Sharma", age: 22, branch: "CSE", source: TAG },
  { rollNo: 303, name: "Priya Verma", age: 21, branch: "IT", source: TAG },
  { rollNo: 304, name: "Rohan Mehta", age: 19, branch: "ECE", source: TAG },
  { rollNo: 305, name: "Sneha Gupta", age: 23, branch: "CSE", source: TAG }
]);

// 2. Find all students older than 20
print("Students older than 20:");
printjson(dbRef.students.find({ age: { $gt: 20 }, source: TAG }).sort({ rollNo: 1 }).toArray());

// 3. Update a student's age using $set
dbRef.students.updateOne({ rollNo: 301, source: TAG }, { $set: { age: 21 } });

// 4. Delete one student
dbRef.students.deleteOne({ rollNo: 304, source: TAG });

// 5. Branch summary aggregation
print("Branch summary:");
printjson(
  dbRef.students
    .aggregate([
      { $match: { source: TAG } },
      { $group: { _id: "$branch", count: { $sum: 1 }, avgAge: { $avg: "$age" } } },
      { $sort: { _id: 1 } }
    ])
    .toArray()
);

print("Remaining students:");
printjson(dbRef.students.find({ source: TAG }).sort({ rollNo: 1 }).toArray());
