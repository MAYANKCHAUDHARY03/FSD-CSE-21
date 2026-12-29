const test = require("node:test");
const assert = require("node:assert/strict");
const { createServer } = require("../server");

async function startTestServer() {
  const server = createServer({ logRequests: false });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  return { server, baseUrl: `http://127.0.0.1:${port}` };
}

test("GET /, /hello, /json, /health, HEAD, 404, and 405 behave correctly", async (t) => {
  const { server, baseUrl } = await startTestServer();
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const homeRes = await fetch(`${baseUrl}/`);
  assert.equal(homeRes.status, 200);
  assert.equal(await homeRes.text(), "Hello World");
  assert.equal(homeRes.headers.get("x-content-type-options"), "nosniff");
  assert.equal(homeRes.headers.get("cache-control"), "no-store");
  assert.equal(homeRes.headers.get("x-experiment"), "Experiment-3");

  const helloRes = await fetch(`${baseUrl}/hello`);
  assert.equal(helloRes.status, 200);
  assert.equal(await helloRes.text(), "Hello World");

  const jsonRes = await fetch(`${baseUrl}/json?course=FSD&sem=3`);
  assert.equal(jsonRes.status, 200);
  const jsonBody = await jsonRes.json();
  assert.equal(jsonBody.message, "Hello World");
  assert.equal(jsonBody.url, "/json");
  assert.deepEqual(jsonBody.query, { course: "FSD", sem: "3" });

  const healthRes = await fetch(`${baseUrl}/health`);
  assert.equal(healthRes.status, 200);
  const healthBody = await healthRes.json();
  assert.equal(healthBody.status, "ok");
  assert.equal(typeof healthBody.uptimeSeconds, "number");

  const headRes = await fetch(`${baseUrl}/hello`, { method: "HEAD" });
  assert.equal(headRes.status, 200);
  assert.equal(await headRes.text(), "");

  const notFoundRes = await fetch(`${baseUrl}/missing`);
  assert.equal(notFoundRes.status, 404);

  const methodRes = await fetch(`${baseUrl}/`, { method: "POST" });
  assert.equal(methodRes.status, 405);
  assert.equal(methodRes.headers.get("allow"), "GET, HEAD");

  const statusRes = await fetch(`${baseUrl}/status`);
  assert.equal(statusRes.status, 200);
  const statusBody = await statusRes.json();
  assert.equal(statusBody.status, "ok");
  assert.equal(statusBody.requestsServed, 8);
  assert.equal(statusBody.nodeVersion, process.version);

  const malformedStatus = await new Promise((resolve, reject) => {
    const req = require("http").request(
      { host: "127.0.0.1", port: server.address().port, path: "/bad", headers: { host: "invalid host:abc" } },
      (res) => {
        res.resume();
        resolve(res.statusCode);
      }
    );
    req.on("error", reject);
    req.end();
  });
  assert.equal(malformedStatus, 400);
});
