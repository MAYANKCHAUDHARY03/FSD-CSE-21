const fs = require("fs/promises");
const path = require("path");

const DEFAULT_PAGES_DIR = path.join(__dirname, "pages");

function resolvePagePath(fileName, pagesDirectory = DEFAULT_PAGES_DIR) {
  if (typeof fileName !== "string" || !fileName.trim()) {
    throw new TypeError("Page filename must be a non-empty string");
  }
  const baseDir = path.resolve(pagesDirectory);
  const target = path.resolve(baseDir, fileName);
  if (!target.startsWith(baseDir + path.sep)) {
    throw new Error(`Invalid page path: ${fileName}`);
  }
  return target;
}

function createPageLoader({ pagesDirectory = DEFAULT_PAGES_DIR, useCache = false } = {}) {
  const cache = new Map();

  async function readHtmlPage(fileName) {
    const filePath = resolvePagePath(fileName, pagesDirectory);
    if (useCache && cache.has(filePath)) {
      return cache.get(filePath);
    }
    const html = await fs.readFile(filePath, "utf8");
    if (useCache) {
      cache.set(filePath, html);
    }
    return html;
  }

  function clearCache() {
    cache.clear();
  }

  return { readHtmlPage, clearCache };
}

module.exports = {
  DEFAULT_PAGES_DIR,
  resolvePagePath,
  createPageLoader
};
