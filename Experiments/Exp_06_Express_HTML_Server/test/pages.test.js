const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs/promises");
const os = require("os");
const path = require("path");
const {
  resolvePagePath,
  computeEtag,
  listAvailablePages,
  createPageLoader
} = require("../pageLoader");

test("resolvePagePath prevents directory traversal", () => {
  assert.throws(() => resolvePagePath("../server.js"), /Invalid page path/);
  assert.throws(() => resolvePagePath(""), TypeError);
  assert.ok(resolvePagePath("index.html").endsWith(path.join("pages", "index.html")));
});

test("createPageLoader loads real experiment HTML pages with landmarks", async () => {
  const { readHtmlPage } = createPageLoader({ useCache: false });
  for (const page of ["index.html", "about.html", "contact.html"]) {
    const html = await readHtmlPage(page);
    assert.match(html, /<header>/i);
    assert.match(html, /<main>/i);
    assert.match(html, /aria-current="page"/i);
  }
});

test("createPageLoader caches content when useCache is enabled", async (t) => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "exp06-cache-"));
  t.after(() => fs.rm(tmpDir, { recursive: true, force: true }));

  const target = path.join(tmpDir, "page.html");
  await fs.writeFile(target, "<p>v1</p>", "utf8");

  const loader = createPageLoader({ pagesDirectory: tmpDir, useCache: true });
  assert.equal(await loader.readHtmlPage("page.html"), "<p>v1</p>");

  await fs.writeFile(target, "<p>v2</p>", "utf8");
  assert.equal(await loader.readHtmlPage("page.html"), "<p>v1</p>");

  loader.clearCache();
  assert.equal(await loader.readHtmlPage("page.html"), "<p>v2</p>");
});

test("listAvailablePages returns sorted html files and computeEtag is deterministic", async () => {
  const pages = await listAvailablePages();
  assert.deepEqual(pages, ["about.html", "contact.html", "index.html"]);
  const tag1 = computeEtag("<h1>Hello</h1>");
  const tag2 = computeEtag("<h1>Hello</h1>");
  const tag3 = computeEtag("<h1>World</h1>");
  assert.equal(tag1, tag2);
  assert.notEqual(tag1, tag3);
  assert.match(tag1, /^"[0-9a-f]{16}"$/);
});
