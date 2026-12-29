const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const schema = require("./schema");
const { createResolvers } = require("./resolvers");

function createApp({ seedStudents } = {}) {
  const app = express();
  const rootValue = createResolvers(seedStudents);

  app.get("/", (req, res) => {
    res.json({
      message: "Experiment 4 GraphQL API is running",
      graphqlEndpoint: "/graphql",
      healthEndpoint: "/health"
    });
  });

  app.get("/health", (req, res) => {
    res.json({
      status: "ok",
      studentCount: rootValue.studentCount(),
      timestamp: new Date().toISOString()
    });
  });

  app.use(
    "/graphql",
    graphqlHTTP({
      schema,
      rootValue,
      graphiql: process.env.NODE_ENV !== "production",
      customFormatErrorFn: (err) => ({
        message: err.message,
        locations: err.locations,
        path: err.path
      })
    })
  );

  return app;
}

const app = createApp();
const PORT = Number(process.env.PORT) || 3004;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`GraphQL API running at http://localhost:${PORT}/graphql`);
  });
}

module.exports = app;
module.exports.createApp = createApp;
