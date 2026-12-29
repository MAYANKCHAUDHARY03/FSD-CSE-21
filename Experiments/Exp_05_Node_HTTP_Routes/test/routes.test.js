const test = require("node:test");
const assert = require("node:assert/strict");
const { createServer } = require("../server");

async function startTestServer() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  return { server, baseUrl: `http://127.0.0.1:${port}` };
}

test("Full REST CRUD lifecycle, filtering, PATCH, and validation", async (t) => {
  const { server, baseUrl } = await startTestServer();
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const health = await (await fetch(`${baseUrl}/health`)).json();
  assert.equal(health.status, "ok");
  assert.equal(health.itemCount, 2);

  const filtered = await (await fetch(`${baseUrl}/items?completed=true`)).json();
  assert.equal(filtered.count, 1);

  const searched = await (await fetch(`${baseUrl}/items?search=express`)).json();
  assert.equal(searched.count, 1);

  const badFilter = await fetch(`${baseUrl}/items?completed=maybe`);
  assert.equal(badFilter.status, 400);

  const badId = await fetch(`${baseUrl}/items/abc`);
  assert.equal(badId.status, 400);

  const createRes = await fetch(`${baseUrl}/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "  Build REST API  ", completed: false })
  });
  assert.equal(createRes.status, 201);
  const created = (await createRes.json()).data;
  assert.equal(created.id, 3);
  assert.equal(created.title, "Build REST API");

  const patchRes = await fetch(`${baseUrl}/items/3`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed: true })
  });
  assert.equal(patchRes.status, 200);
  assert.equal((await patchRes.json()).data.completed, true);

  const badPutRes = await fetch(`${baseUrl}/items/3`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed: false })
  });
  assert.equal(badPutRes.status, 400);

  const putRes = await fetch(`${baseUrl}/items/3`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Updated REST API", completed: false })
  });
  assert.equal(putRes.status, 200);
  assert.equal((await putRes.json()).data.title, "Updated REST API");

  const delRes = await fetch(`${baseUrl}/items/3`, { method: "DELETE" });
  assert.equal(delRes.status, 200);

  const getDeleted = await fetch(`${baseUrl}/items/3`);
  assert.equal(getDeleted.status, 404);

  const invalidJson = await fetch(`${baseUrl}/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{invalid json"
  });
  assert.equal(invalidJson.status, 400);

  const statsRes = await (await fetch(`${baseUrl}/items/stats`)).json();
  assert.deepEqual(statsRes.data, { total: 2, completed: 1, pending: 1 });

  const emptyPatch = await fetch(`${baseUrl}/items/1`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({})
  });
  assert.equal(emptyPatch.status, 400);
});
