const http = require("http");

const INITIAL_ITEMS = [
  { id: 1, title: "Node.js HTTP Module", completed: true },
  { id: 2, title: "REST Routing without Express", completed: false }
];

const MAX_BODY_BYTES = 1e6;

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(JSON.stringify(payload));
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    let exceeded = false;
    req.on("data", (chunk) => {
      if (exceeded) return;
      body += chunk;
      if (Buffer.byteLength(body, "utf8") > MAX_BODY_BYTES) {
        exceeded = true;
        const err = new Error("Payload too large");
        err.statusCode = 413;
        reject(err);
        req.destroy();
      }
    });
    req.on("end", () => {
      if (exceeded) return;
      if (!body.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch {
        const err = new Error("Invalid JSON body");
        err.statusCode = 400;
        reject(err);
      }
    });
    req.on("error", (err) => {
      if (!exceeded) reject(err);
    });
  });
}

function createServer(seedItems = INITIAL_ITEMS) {
  const items = seedItems.map((item) => ({ ...item }));
  let nextId = items.reduce((max, item) => Math.max(max, item.id), 0) + 1;

  return http.createServer(async (req, res) => {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = url.pathname;
    const method = req.method;

    try {
      if (method === "GET" && pathname === "/health") {
        return sendJson(res, 200, {
          status: "ok",
          itemCount: items.length,
          timestamp: new Date().toISOString()
        });
      }

      if (method === "GET" && pathname === "/") {
      return sendJson(res, 200, {
        message: "Experiment 5: Node.js HTTP Routes (GET, POST, PUT, PATCH, DELETE)",
        endpoints: [
          "GET /items?completed=true|false&search=...",
          "GET /items/:id",
          "POST /items",
          "PUT /items/:id",
          "PATCH /items/:id",
          "DELETE /items/:id"
        ]
      });
    }

    if (method === "GET" && pathname === "/items") {
      let result = items;
      const completedParam = url.searchParams.get("completed");
      if (completedParam === "true" || completedParam === "false") {
        const flag = completedParam === "true";
        result = result.filter((item) => item.completed === flag);
      } else if (completedParam !== null) {
        return sendJson(res, 400, {
          success: false,
          message: "Query param 'completed' must be 'true' or 'false'"
        });
      }

      const search = url.searchParams.get("search");
      if (search && search.trim()) {
        const needle = search.trim().toLowerCase();
        result = result.filter((item) => item.title.toLowerCase().includes(needle));
      }

      return sendJson(res, 200, { success: true, count: result.length, data: result });
    }

      if (method === "GET" && pathname === "/items/stats") {
        const completed = items.filter((item) => item.completed).length;
        return sendJson(res, 200, {
          success: true,
          data: {
            total: items.length,
            completed,
            pending: items.length - completed
          }
        });
      }

    if (pathname.startsWith("/items/") && !/^\/items\/\d+$/.test(pathname)) {
      return sendJson(res, 400, {
        success: false,
        message: "Item id must be a positive integer"
      });
    }

    const itemMatch = pathname.match(/^\/items\/(\d+)$/);
    if (itemMatch) {
      const id = Number(itemMatch[1]);
      const index = items.findIndex((item) => item.id === id);

      if (method === "GET") {
        if (index === -1) {
          return sendJson(res, 404, { success: false, message: "Item not found" });
        }
        return sendJson(res, 200, { success: true, data: items[index] });
      }

      if (method === "PUT" || method === "PATCH") {
        if (index === -1) {
          return sendJson(res, 404, { success: false, message: "Item not found" });
        }
        const body = await readRequestBody(req);
        if (body.title === undefined && body.completed === undefined) {
          return sendJson(res, 400, {
            success: false,
            message: "Provide at least one updatable field ('title' or 'completed')"
          });
        }
        if (method === "PUT" && (typeof body.title !== "string" || !body.title.trim())) {
          return sendJson(res, 400, {
            success: false,
            message: "Field 'title' (non-empty string) is required for PUT"
          });
        }
        if (body.title !== undefined) {
          if (typeof body.title !== "string" || !body.title.trim()) {
            return sendJson(res, 400, {
              success: false,
              message: "Field 'title' must be a non-empty string"
            });
          }
          items[index].title = body.title.trim();
        }
        if (body.completed !== undefined) {
          if (typeof body.completed !== "boolean") {
            return sendJson(res, 400, {
              success: false,
              message: "Field 'completed' must be a boolean"
            });
          }
          items[index].completed = body.completed;
        }
        return sendJson(res, 200, {
          success: true,
          message: "Item updated",
          data: items[index]
        });
      }

      if (method === "DELETE") {
        if (index === -1) {
          return sendJson(res, 404, { success: false, message: "Item not found" });
        }
        const [deleted] = items.splice(index, 1);
        return sendJson(res, 200, {
          success: true,
          message: "Item deleted",
          data: deleted
        });
      }
    }

    if (method === "POST" && pathname === "/items") {
      const body = await readRequestBody(req);
      if (!body.title || typeof body.title !== "string") {
        return sendJson(res, 400, {
          success: false,
          message: "Field 'title' (string) is required"
        });
      }
      const created = {
        id: nextId++,
        title: body.title.trim(),
        completed: Boolean(body.completed)
      };
      items.push(created);
      return sendJson(res, 201, {
        success: true,
        message: "Item created",
        data: created
      });
    }

    return sendJson(res, 404, {
      success: false,
      message: `Route ${method} ${pathname} not found`
    });
  } catch (err) {
    const status = err.statusCode || 500;
    return sendJson(res, status, { success: false, message: err.message });
  }
  });
}

const server = createServer();

const PORT = Number(process.env.PORT) || 3005;

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Experiment 5 HTTP routing server running at http://localhost:${PORT}`);
  });
}

module.exports = server;
module.exports.createServer = createServer;
