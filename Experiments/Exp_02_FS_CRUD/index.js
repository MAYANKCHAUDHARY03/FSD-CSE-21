const fs = require("fs/promises");
const path = require("path");

const DATA_DIR = path.join(__dirname, "data");

function assertContentString(content) {
  if (typeof content !== "string") {
    throw new TypeError("File content must be a string");
  }
}

function resolveSafePath(targetPath, baseDir = DATA_DIR) {
  if (typeof targetPath !== "string" || !targetPath.trim()) {
    throw new TypeError("File path must be a non-empty string");
  }
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.isAbsolute(targetPath)
    ? path.resolve(targetPath)
    : path.resolve(resolvedBase, targetPath);

  if (
    resolvedTarget !== resolvedBase &&
    !resolvedTarget.startsWith(resolvedBase + path.sep)
  ) {
    throw new Error(`Path traversal denied: ${targetPath}`);
  }
  return resolvedTarget;
}

async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

// CREATE
async function createFile(filePath, content, { baseDir = DATA_DIR, silent = false } = {}) {
  assertContentString(content);
  const safePath = resolveSafePath(filePath, baseDir);
  await ensureDir(path.dirname(safePath));
  await fs.writeFile(safePath, content, "utf8");
  if (!silent) console.log(`[CREATE] Created file: ${path.basename(safePath)}`);
  return safePath;
}

// READ
async function readFile(filePath, { baseDir = DATA_DIR, silent = false } = {}) {
  const safePath = resolveSafePath(filePath, baseDir);
  try {
    const data = await fs.readFile(safePath, "utf8");
    if (!silent) console.log(`[READ] Contents of ${path.basename(safePath)}:\n${data}`);
    return data;
  } catch (err) {
    if (err.code === "ENOENT") {
      throw new Error(`File not found: ${path.basename(safePath)}`);
    }
    if (err.code === "EISDIR") {
      throw new Error(`Cannot read directory as file: ${path.basename(safePath)}`);
    }
    throw err;
  }
}

// UPDATE (append or overwrite)
async function appendToFile(filePath, extraContent, { baseDir = DATA_DIR, silent = false } = {}) {
  assertContentString(extraContent);
  const safePath = resolveSafePath(filePath, baseDir);
  await fs.appendFile(safePath, extraContent, "utf8");
  if (!silent) console.log(`[UPDATE - Append] Appended content to ${path.basename(safePath)}`);
}

async function replaceFileContent(filePath, newContent, { baseDir = DATA_DIR, silent = false } = {}) {
  assertContentString(newContent);
  const safePath = resolveSafePath(filePath, baseDir);
  await ensureDir(path.dirname(safePath));
  await fs.writeFile(safePath, newContent, "utf8");
  if (!silent) console.log(`[UPDATE - Replace] Updated ${path.basename(safePath)}`);
}

// DELETE
async function deleteFile(filePath, { baseDir = DATA_DIR, silent = false } = {}) {
  const safePath = resolveSafePath(filePath, baseDir);
  try {
    await fs.unlink(safePath);
    if (!silent) console.log(`[DELETE] Deleted file: ${path.basename(safePath)}`);
    return true;
  } catch (err) {
    if (err.code === "ENOENT") {
      return false;
    }
    throw err;
  }
}

// METADATA & DIRECTORY HELPERS
async function getFileInfo(filePath, { baseDir = DATA_DIR } = {}) {
  const safePath = resolveSafePath(filePath, baseDir);
  const stats = await fs.stat(safePath);
  return {
    name: path.basename(safePath),
    sizeBytes: stats.size,
    isFile: stats.isFile(),
    modifiedAt: stats.mtime.toISOString()
  };
}

async function listFiles(dirPath = DATA_DIR, { baseDir = DATA_DIR } = {}) {
  const safeDir = resolveSafePath(dirPath, baseDir);
  await ensureDir(safeDir);
  const entries = await fs.readdir(safeDir);
  return entries.sort();
}

async function copyFile(sourcePath, destinationPath, { baseDir = DATA_DIR } = {}) {
  const safeSource = resolveSafePath(sourcePath, baseDir);
  const safeDest = resolveSafePath(destinationPath, baseDir);
  await ensureDir(path.dirname(safeDest));
  await fs.copyFile(safeSource, safeDest);
  return safeDest;
}

async function exists(filePath, { baseDir = DATA_DIR } = {}) {
  const safePath = resolveSafePath(filePath, baseDir);
  try {
    await fs.access(safePath);
    return true;
  } catch {
    return false;
  }
}

async function renameFile(sourcePath, destinationPath, { baseDir = DATA_DIR } = {}) {
  const safeSource = resolveSafePath(sourcePath, baseDir);
  const safeDest = resolveSafePath(destinationPath, baseDir);
  await ensureDir(path.dirname(safeDest));
  await fs.rename(safeSource, safeDest);
  return safeDest;
}

// JSON HELPERS
async function writeJsonFile(filePath, data, { baseDir = DATA_DIR, silent = true } = {}) {
  const serialized = `${JSON.stringify(data, null, 2)}\n`;
  return createFile(filePath, serialized, { baseDir, silent });
}

async function readJsonFile(filePath, { baseDir = DATA_DIR, silent = true } = {}) {
  const raw = await readFile(filePath, { baseDir, silent });
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`Invalid JSON in ${path.basename(filePath)}: ${err.message}`);
  }
}

async function runCrudDemo() {
  const sampleTxt = path.join(DATA_DIR, "experiment2.txt");
  const tempTxt = path.join(DATA_DIR, "temp_record.txt");

  console.log("=== Experiment 2: File CRUD Operations using fs module ===\n");

  // 1. CREATE
  await createFile(sampleTxt, "Line 1: Initial record created using fs.writeFile.\n");
  await createFile(tempTxt, "Temporary file to demonstrate deletion.\n");

  // 2. READ
  await readFile(sampleTxt);

  // 3. UPDATE
  await appendToFile(sampleTxt, "Line 2: Appended using fs.appendFile.\n");
  await readFile(sampleTxt);

  await replaceFileContent(
    sampleTxt,
    "Line 1: Updated record via fs.writeFile.\nLine 2: Retained after update.\n"
  );
  await readFile(sampleTxt);

  // 4. DELETE
  await deleteFile(tempTxt);

  const remainingFiles = await fs.readdir(DATA_DIR);
  console.log("[LIST] Remaining files in data directory:", remainingFiles);
}

if (require.main === module) {
  runCrudDemo().catch((err) => {
    console.error("FS CRUD Error:", err);
    process.exit(1);
  });
}

module.exports = {
  DATA_DIR,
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
};
