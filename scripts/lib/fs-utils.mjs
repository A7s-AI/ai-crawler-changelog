import fs from "node:fs";
import path from "node:path";

/**
 * Ensure parent directory exists.
 * @param {string} filePath
 */
export function ensureParentDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

/**
 * Read JSON file if it exists, otherwise return fallback.
 * @param {string} filePath
 * @param {any} fallback
 */
export function readJsonIfExists(filePath, fallback = null) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

/**
 * Write UTF-8 text atomically via temp file + rename.
 * @param {string} filePath
 * @param {string} content
 */
export function writeTextAtomic(filePath, content) {
  ensureParentDir(filePath);
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, content, "utf8");
  fs.renameSync(tmpPath, filePath);
}

/**
 * Write pretty-printed JSON with trailing newline atomically.
 * @param {string} filePath
 * @param {any} data
 */
export function writeJsonAtomic(filePath, data) {
  writeTextAtomic(filePath, `${JSON.stringify(data, null, 2)}\n`);
}

/**
 * Read JSONL records from file (returns [] if missing).
 * @param {string} filePath
 * @returns {Array<any>}
 */
export function readJsonl(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, "utf8");
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

/**
 * Write JSONL records atomically.
 * @param {string} filePath
 * @param {Array<any>} records
 */
export function writeJsonl(filePath, records) {
  const body = records.map((r) => JSON.stringify(r)).join("\n");
  writeTextAtomic(filePath, body ? `${body}\n` : "");
}
