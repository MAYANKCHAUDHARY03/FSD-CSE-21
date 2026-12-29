const express = require("express");
const { createPageLoader, computeEtag } = require("./pageLoader");

const PORT = Number(process.env.PORT) || 3006;

function createApp({ useCache = process.env.NODE_ENV === "production" } = {}) {
  const app = express();
  const { readHtmlPage } = createPageLoader({ useCache });

  async function serveHtml(fileName, req, res) {
    try {
      const html = await readHtmlPage(fileName);
      const etag = computeEtag(html);
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("ETag", etag);
      if (req.headers["if-none-match"] === etag) {
        return res.status(304).end();
      }
      res.type("html").send(html);
    } catch (error) {
      console.error(`Unable to read HTML file (${fileName}):`, error.message);
      res.status(500).send("<h1>500 - Unable to load the page.</h1>");
    }
  }

  app.get("/health", (req, res) => {
    res.json({ status: "ok", cacheEnabled: useCache, timestamp: new Date().toISOString() });
  });

  app.get("/", (req, res) => serveHtml("index.html", req, res));
  app.get("/about", (req, res) => serveHtml("about.html", req, res));
  app.get("/contact", (req, res) => serveHtml("contact.html", req, res));

  app.use((req, res) => {
    res.status(404).send("<h1>404 - Page Not Found</h1>");
  });

  return app;
}

const app = createApp();

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Experiment 6 server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
module.exports.createApp = createApp;
