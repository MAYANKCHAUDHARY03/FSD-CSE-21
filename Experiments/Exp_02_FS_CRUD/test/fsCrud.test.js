const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs/promises");
const os = require("os");
const path = require("path");

const {
  resolveSafePath,
  createFile,
  readFile,
  appendToFile,
  replaceFileContent,
  deleteFile,
  getFileInfo,
  listFiles,
  copyFile,
  exists,
  renameFile,
  writeJsonFile,
  readJsonFile
} = require("../index");

test("FS CRUD lifecycle works inside isolated directory", async (t) => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "exp02-fs-"));
  t.after(() => fs.rm(tmpDir, { recursive: true, force: true }));

  const opts = { baseDir: tmpDir, silent: true };

  await createFile("notes.txt", "Line 1\n", opts);
  assert.equal(await readFile("notes.txt", opts), "Line 1\n");

  await appendToFile("notes.txt", "Line 2\n", opts);
  assert.equal(await readFile("notes.txt", opts), "Line 1\nLine 2\n");

  await replaceFileContent("notes.txt", "Replaced\n", opts);
  assert.equal(await readFile("notes.txt", opts), "Replaced\n");

  const info = await getFileInfo("notes.txt", { baseDir: tmpDir });
  assert.equal(info.name, "notes.txt");
  assert.equal(info.isFile, true);
  assert.ok(info.sizeBytes > 0);

  await copyFile("notes.txt", "backup/notes_copy.txt", { baseDir: tmpDir });
  assert.equal(await readFile("backup/notes_copy.txt", opts), "Replaced\n");

  const entries = await listFiles(tmpDir, { baseDir: tmpDir });
  assert.deepEqual(entries, ["backup", "notes.txt"]);

  assert.equal(await exists("notes.txt", { baseDir: tmpDir }), true);
  await assert.rejects(() => readFile("backup", opts), /Cannot read directory/);
  await renameFile("backup/notes_copy.txt", "backup/renamed.txt", { baseDir: tmpDir });
  assert.equal(await exists("backup/notes_copy.txt", { baseDir: tmpDir }), false);
  assert.equal(await exists("backup/renamed.txt", { baseDir: tmpDir }), true);

  assert.equal(await deleteFile("notes.txt", opts), true);
  assert.equal(await deleteFile("notes.txt", opts), false);
  await assert.rejects(() => readFile("notes.txt", opts), /File not found/);
});

test("JSON helpers round-trip and reject invalid JSON", async (t) => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "exp02-json-"));
  t.after(() => fs.rm(tmpDir, { recursive: true, force: true }));

  const payload = { id: 1, topic: "FS CRUD", tags: ["node", "fs"] };
  await writeJsonFile("record.json", payload, { baseDir: tmpDir });
  assert.deepEqual(await readJsonFile("record.json", { baseDir: tmpDir }), payload);

  await createFile("broken.json", "{ not valid json", { baseDir: tmpDir, silent: true });
  await assert.rejects(() => readJsonFile("broken.json", { baseDir: tmpDir }), /Invalid JSON/);
});

test("Path safety and input validation reject unsafe inputs", async () => {
  const base = path.join(os.tmpdir(), "exp02-safe");
  assert.throws(() => resolveSafePath("../outside.txt", base), /Path traversal denied/);
  assert.throws(() => resolveSafePath("", base), TypeError);
  await assert.rejects(() => createFile("bad.txt", 12345, { baseDir: base, silent: true }), TypeError);
});
