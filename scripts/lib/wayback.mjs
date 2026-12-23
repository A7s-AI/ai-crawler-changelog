import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { ensureParentDir } from "./fs-utils.mjs";

const DEFAULT_MIN_INTERVAL_MS = 10_500;
const USER_AGENT = "ai-crawler-changelog/1.0 (polite archival lookup; +https://a7s.ai)";

/**
 * Format Wayback timestamp `YYYYMMDDHHMMSS` to ISO date `YYYY-MM-DD`.
 * @param {string} ts
 * @returns {string}
 */
export function waybackTimestampToDate(ts) {
  if (!/^\d{8,14}$/.test(ts)) {
    throw new Error(`Invalid Wayback timestamp: ${ts}`);
  }
  return `${ts.slice(0, 4)}-${ts.slice(4, 6)}-${ts.slice(6, 8)}`;
}

/**
 * Format Wayback timestamp `YYYYMMDDHHMMSS` to ISO UTC datetime.
 * @param {string} ts
 * @returns {string}
 */
export function waybackTimestampToIso(ts) {
  const padded = ts.padEnd(14, "0");
  return `${padded.slice(0, 4)}-${padded.slice(4, 6)}-${padded.slice(6, 8)}T${padded.slice(8, 10)}:${padded.slice(10, 12)}:${padded.slice(12, 14)}Z`;
}

/**
 * Decode Buffer that might be gzip-compressed even without Content-Encoding header.
 * @param {Buffer} buf
 * @returns {string}
 */
export function decodeMaybeGzip(buf) {
  if (buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b) {
    return zlib.gunzipSync(buf).toString("utf8");
  }
  return buf.toString("utf8");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Strictly serial, polite Wayback Machine client.
 * - Minimum interval >= 10.5s between network requests (persisted in state file)
 * - Local raw response cache to avoid re-fetching
 * - At most 1 gentle retry on transient network/5xx/429 failure
 * - Logs every outbound request timestamp to request-log.jsonl
 */
export class PoliteWaybackClient {
  /**
   * @param {{ cacheDir: string, minIntervalMs?: number, timeoutMs?: number }} options
   */
  constructor({ cacheDir, minIntervalMs = DEFAULT_MIN_INTERVAL_MS, timeoutMs = 30_000 }) {
    if (minIntervalMs < 10_000) {
      throw new Error("Wayback minimum interval must be >= 10000ms");
    }
    this.cacheDir = cacheDir;
    this.minIntervalMs = minIntervalMs;
    this.timeoutMs = timeoutMs;
    this.stateFile = path.join(cacheDir, "rate-limit-state.json");
    this.logFile = path.join(cacheDir, "request-log.jsonl");
    this.lastRequestAt = this.#readLastRequestAt();
  }

  #readLastRequestAt() {
    if (!fs.existsSync(this.stateFile)) return 0;
    try {
      const data = JSON.parse(fs.readFileSync(this.stateFile, "utf8"));
      return Number(data.lastRequestAt) || 0;
    } catch {
      return 0;
    }
  }

  #recordRequest(entry) {
    ensureParentDir(this.stateFile);
    this.lastRequestAt = entry.startedAtMs;
    fs.writeFileSync(this.stateFile, JSON.stringify({ lastRequestAt: this.lastRequestAt }) + "\n", "utf8");
    fs.appendFileSync(this.logFile, JSON.stringify(entry) + "\n", "utf8");
  }

  async #waitTurn() {
    const now = Date.now();
    const elapsed = now - this.lastRequestAt;
    if (this.lastRequestAt > 0 && elapsed < this.minIntervalMs) {
      await sleep(this.minIntervalMs - elapsed);
    }
  }

  #cachePath(kind, key) {
    const hash = crypto.createHash("sha256").update(key).digest("hex").slice(0, 24);
    const safe = key.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 80);
    return path.join(this.cacheDir, kind, `${safe}_${hash}`);
  }

  /**
   * Fetch a URL from Wayback Machine with caching, serial rate limit, and max 1 retry.
   * @param {string} url
   * @param {{ kind: string, key: string, force?: boolean }} options
   * @returns {Promise<{ text: string, fromCache: boolean, status: number }>}
   */
  async fetchText(url, { kind, key, force = false }) {
    const parsed = new URL(url);
    if (parsed.hostname !== "web.archive.org") {
      throw new Error(`Refusing non-Wayback host in Wayback client: ${parsed.hostname}`);
    }
    const base = this.#cachePath(kind, key);
    const bodyPath = `${base}.body`;
    if (!force && fs.existsSync(bodyPath)) {
      const raw = fs.readFileSync(bodyPath);
      return { text: decodeMaybeGzip(raw), fromCache: true, status: 200 };
    }

    let lastError = null;
    for (let attempt = 1; attempt <= 2; attempt++) {
      await this.#waitTurn();
      const startedAtMs = Date.now();
      const prevAtMs = this.lastRequestAt;
      const gapMs = prevAtMs > 0 ? startedAtMs - prevAtMs : null;
      let status = 0;
      try {
        const res = await fetch(url, {
          headers: {
            "user-agent": USER_AGENT,
            "accept": "application/json,text/plain,*/*",
            "accept-encoding": "gzip, deflate",
          },
          signal: AbortSignal.timeout(this.timeoutMs),
        });
        status = res.status;
        const arrBuf = await res.arrayBuffer();
        const buf = Buffer.from(arrBuf);
        this.#recordRequest({
          ts: new Date(startedAtMs).toISOString(),
          startedAtMs,
          gapMs,
          attempt,
          status,
          bytes: buf.length,
          url,
        });
        if (res.ok) {
          ensureParentDir(bodyPath);
          fs.writeFileSync(bodyPath, buf);
          return { text: decodeMaybeGzip(buf), fromCache: false, status };
        }
        lastError = new Error(`Wayback HTTP ${status} for ${url}`);
        if (attempt === 1 && (status === 429 || status >= 500)) {
          await sleep(this.minIntervalMs);
          continue;
        }
        throw lastError;
      } catch (err) {
        if (status === 0) {
          this.#recordRequest({
            ts: new Date(startedAtMs).toISOString(),
            startedAtMs,
            gapMs,
            attempt,
            status: 0,
            error: err instanceof Error ? err.message : String(err),
            url,
          });
        }
        lastError = err;
        if (attempt === 1 && !(err instanceof Error && err.message.startsWith("Wayback HTTP 4"))) {
          continue;
        }
        throw err;
      }
    }
    throw lastError ?? new Error(`Wayback fetch failed for ${url}`);
  }

  /**
   * Query CDX API for deduplicated 200 snapshots (`collapse=digest`).
   * @param {string} targetUrl
   * @param {{ from?: string, to?: string }} options
   * @returns {Promise<Array<{ timestamp: string, original: string, statuscode: string, mimetype: string, digest: string, length: number }>>}
   */
  async queryCdx(targetUrl, { from, to } = {}) {
    const params = new URLSearchParams({
      url: targetUrl,
      output: "json",
      fl: "timestamp,original,statuscode,mimetype,digest,length",
      filter: "statuscode:200",
      collapse: "digest",
    });
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const cdxUrl = `https://web.archive.org/cdx/search/cdx?${params.toString()}`;
    const key = `${targetUrl}_${from || "start"}_${to || "end"}`;
    const { text } = await this.fetchText(cdxUrl, { kind: "cdx", key });
    const rows = JSON.parse(text);
    if (!Array.isArray(rows) || rows.length === 0) return [];
    const header = rows[0];
    const idx = Object.fromEntries(header.map((h, i) => [h, i]));
    return rows.slice(1).map((row) => ({
      timestamp: row[idx.timestamp],
      original: row[idx.original],
      statuscode: row[idx.statuscode],
      mimetype: row[idx.mimetype],
      digest: row[idx.digest],
      length: Number(row[idx.length]) || 0,
    }));
  }

  /**
   * Fetch raw snapshot text for a specific CDX capture (`id_` preserves original bytes).
   * @param {string} timestamp
   * @param {string} originalUrl
   * @returns {Promise<{ text: string, fromCache: boolean }>}
   */
  async fetchSnapshot(timestamp, originalUrl) {
    const snapUrl = `https://web.archive.org/web/${timestamp}id_/${originalUrl}`;
    const key = `${timestamp}_${originalUrl}`;
    const { text, fromCache } = await this.fetchText(snapUrl, { kind: "snapshots", key });
    return { text, fromCache };
  }
}
