const { buildSchema } = require("graphql");

const schema = buildSchema(`
  type Student {
    id: ID!
    name: String!
    branch: String!
    semester: Int!
  }

  type BranchStat {
    branch: String!
    count: Int!
  }

  type Query {
    hello: String!
    students: [Student!]!
    studentsByBranch(branch: String!): [Student!]!
    studentsBySemester(semester: Int!): [Student!]!
    branchStats: [BranchStat!]!
    studentCount: Int!
    student(id: ID!): Student
  }

  type Mutation {
    addStudent(name: String!, branch: String!, semester: Int!): Student!
    updateStudent(id: ID!, name: String, branch: String, semester: Int): Student
    deleteStudent(id: ID!): Boolean!
  }
`);

module.exports = schema;
