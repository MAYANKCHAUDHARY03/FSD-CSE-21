const http = require("http");

const PORT = Number(process.env.PORT) || 3003;

const server = http.createServer((req, res) => {
  res.setHeader("X-Powered-By", "Node.js HTTP Module");
  res.setHeader("X-Experiment", "Experiment-3");

  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;
  const method = req.method || "GET";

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

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Experiment 3 HTTP server running at http://localhost:${PORT}`);
  });
}

module.exports = server;
