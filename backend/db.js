// Simple JSON-file-backed data store.
// Not for massive scale, but perfectly fine for a college project / small store
// and easy to later swap for Postgres/MongoDB without touching route logic much.
const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function filePath(name) {
  return path.join(DATA_DIR, `${name}.json`);
}

function readTable(name) {
  const fp = filePath(name);
  if (!fs.existsSync(fp)) return [];
  const raw = fs.readFileSync(fp, "utf-8").trim();
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error(`Failed to parse ${name}.json, resetting to []`, e);
    return [];
  }
}

function writeTable(name, rows) {
  fs.writeFileSync(filePath(name), JSON.stringify(rows, null, 2), "utf-8");
}

function nextId(rows) {
  return rows.reduce((max, r) => Math.max(max, r.id || 0), 0) + 1;
}

module.exports = { readTable, writeTable, nextId };
