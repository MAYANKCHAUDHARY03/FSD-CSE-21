const http = require("http");

const PORT = Number(process.env.PORT) || 3003;

function createServer({ logRequests = false } = {}) {
  let requestCount = 0;

  return http.createServer((req, res) => {
    requestCount += 1;
    const startTime = Date.now();
    res.setHeader("X-Powered-By", "Node.js HTTP Module");
    res.setHeader("X-Experiment", "Experiment-3");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");

    let url;
    try {
      url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    } catch {
      res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ status: 400, error: "Malformed request URL" }));
      return;
    }
    const pathname = url.pathname;
    const method = req.method || "GET";

    if (logRequests) {
      res.on("finish", () => {
        const duration = Date.now() - startTime;
        console.log(`${method} ${pathname} -> ${res.statusCode} (${duration}ms)`);
      });
    }

    const sendResponse = (statusCode, contentType, body) => {
      res.writeHead(statusCode, { "Content-Type": contentType });
      res.end(method === "HEAD" ? undefined : body);
    };

    if (method !== "GET" && method !== "HEAD") {
      res.setHeader("Allow", "GET, HEAD");
      sendResponse(405, "application/json; charset=utf-8", JSON.stringify({
        status: 405,
        error: "Method Not Allowed",
        allowed: ["GET", "HEAD"]
      }));
      return;
    }

    if (pathname === "/health") {
      sendResponse(
        200,
        "application/json; charset=utf-8",
        JSON.stringify({
          status: "ok",
          uptimeSeconds: Number(process.uptime().toFixed(2)),
          timestamp: new Date().toISOString()
        })
      );
      return;
    }

    if (pathname === "/status") {
      sendResponse(
        200,
        "application/json; charset=utf-8",
        JSON.stringify({
          status: "ok",
          requestsServed: requestCount,
          nodeVersion: process.version,
          uptimeSeconds: Number(process.uptime().toFixed(2))
        })
      );
      return;
    }

    if (pathname === "/json") {
      sendResponse(
        200,
        "application/json; charset=utf-8",
        JSON.stringify({
          status: 200,
          message: "Hello World",
          method,
          url: pathname,
          query: Object.fromEntries(url.searchParams.entries())
        })
      );
      return;
    }

    if (pathname === "/" || pathname === "/hello") {
      sendResponse(200, "text/plain; charset=utf-8", "Hello World");
      return;
    }

    sendResponse(404, "text/plain; charset=utf-8", "404 Not Found");
  });
}

const server = createServer({ logRequests: require.main === module });

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Experiment 3 HTTP server running at http://localhost:${PORT}`);
  });

  const shutdown = (signal) => {
    console.log(`\nReceived ${signal}. Closing HTTP server...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

module.exports = server;
module.exports.createServer = createServer;
