import crypto from "node:crypto";

const NAMED_ENTITIES = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
};

export const DEFAULT_MIN_CONTENT_LENGTH = 200;

function decodeEntities(text) {
  return text
    .replace(/&(?:nbsp|amp|lt|gt|quot|#39|apos);/gi, (m) => NAMED_ENTITIES[m.toLowerCase()] ?? m)
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));
}

/**
 * Normalize HTML or Markdown doc body into stable plain text to reduce spurious hash churn.
 * When a <main> or <article> container is found, in-article <aside> callout blocks (e.g. Google
 * Developers `<aside class="note">` / `<aside class="key-point">`) are preserved because vendors
 * frequently place timeline and policy updates inside them.
 * @param {string} rawBody
 * @returns {string}
 */
export function normalizeDocText(rawBody) {
  if (typeof rawBody !== "string") return "";
  let s = rawBody;
  let insidePrimaryContainer = false;
  const mainMatch = s.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const articleMatch = s.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
  if (mainMatch && mainMatch[1].length > 200) {
    s = mainMatch[1];
    insidePrimaryContainer = true;
  } else if (articleMatch && articleMatch[1].length > 200) {
    s = articleMatch[1];
    insidePrimaryContainer = true;
  }
  const stripTagsPattern = insidePrimaryContainer
    ? /<(script|style|noscript|svg|template|nav|header|footer)\b[^>]*>[\s\S]*?<\/\1>/gi
    : /<(script|style|noscript|svg|template|nav|header|footer|aside)\b[^>]*>[\s\S]*?<\/\1>/gi;

  s = s
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(stripTagsPattern, " ")
    .replace(/<[^>]+>/g, " ");
  s = decodeEntities(s);
  return s.replace(/\s+/g, " ").trim();
}

/**
 * Compute SHA-256 hex digest of normalized document text.
 * @param {string} normalizedText
 * @returns {string}
 */
export function hashDocText(normalizedText) {
  return crypto.createHash("sha256").update(normalizedText, "utf8").digest("hex");
}

function stableSortValue(value) {
  if (Array.isArray(value)) {
    const mapped = value.map(stableSortValue);
    if (mapped.every((item) => typeof item === "string" || typeof item === "number")) {
      return [...mapped].sort((a, b) => String(a).localeCompare(String(b)));
    }
    return mapped;
  }
  if (value && typeof value === "object") {
    const sorted = {};
    for (const key of Object.keys(value).sort()) {
      sorted[key] = stableSortValue(value[key]);
    }
    return sorted;
  }
  return value;
}

/**
 * Extract only the allow-listed top-level fields from a JSON API response (e.g. IETF Datatracker
 * `rev`, `expires`, `states`) and return a deterministic JSON string so unrelated metadata churn
 * never causes false change alerts.
 * @param {string} rawBody
 * @param {string[]} fields
 * @returns {string}
 */
export function normalizeJsonFields(rawBody, fields) {
  if (typeof rawBody !== "string") return "";
  const parsed = JSON.parse(rawBody);
  const picked = {};
  for (const field of [...fields].sort()) {
    if (Object.prototype.hasOwnProperty.call(parsed, field)) {
      picked[field] = stableSortValue(parsed[field]);
    } else {
      picked[field] = null;
    }
  }
  return JSON.stringify(picked);
}

function canonicalDocUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    u.hash = "";
    return u.toString();
  } catch {
    return String(rawUrl ?? "").trim();
  }
}

/**
 * Collect unique official documentation pages to monitor from both `data/bots.json`
 * and `data/watched-docs.json`, deduplicating by both `id` and canonical URL so no
 * page is fetched or tracked twice.
 * @param {{ bots?: Array<any> }} botsDoc
 * @param {{ docs?: Array<any> }} [watchedDocsDoc]
 * @returns {Array<{ id: string, url: string, spa_shell_tolerant?: boolean, min_content_length?: number }>}
 */
export function collectWatchedDocs(botsDoc, watchedDocsDoc = { docs: [] }) {
  const byId = new Map();
  const seenUrls = new Set();

  const register = (entry) => {
    if (!entry?.url || !/^https?:\/\//.test(entry.url)) return;
    const normUrl = canonicalDocUrl(entry.url);
    if (byId.has(entry.id) || seenUrls.has(normUrl)) return;
    byId.set(entry.id, entry);
    seenUrls.add(normUrl);
  };

  for (const bot of botsDoc?.bots ?? []) {
    if (bot.docs_url && /^https?:\/\//.test(bot.docs_url)) {
      const key = bot.docs_id ?? new URL(bot.docs_url).hostname + new URL(bot.docs_url).pathname;
      register({ id: key, url: bot.docs_url });
    }
  }

  for (const doc of watchedDocsDoc?.docs ?? []) {
    if (doc?.id && doc?.url && /^https?:\/\//.test(doc.url)) {
      register({
        id: doc.id,
        url: doc.url,
        spa_shell_tolerant: Boolean(doc.spa_shell_tolerant),
        min_content_length:
          typeof doc.min_content_length === "number" ? doc.min_content_length : undefined,
        json_fields:
          Array.isArray(doc.json_fields) && doc.json_fields.length > 0 ? [...doc.json_fields] : undefined,
      });
    }
  }

  return [...byId.values()];
}

/**
 * Compare current normalized doc hashes against previous baseline state.
 * Deliberately omits `checked_at` so unchanged pages produce zero git diff.
 * Only updates `sha256`, `length`, and `last_changed_at` when content actually changes.
 * Supports `spa_shell_tolerant` docs: if a known client-rendered SPA returns only a short shell
 * (< `min_content_length`), no false error or churn is emitted; once readable body text appears,
 * it transitions cleanly to normal hash tracking and emits a change notification.
 * @param {Record<string, { url: string, sha256: string | null, length: number, last_changed_at?: string, status?: string }>} previousState
 * @param {Array<{ id: string, url: string, text: string, spa_shell_tolerant?: boolean, min_content_length?: number }>} fetchedDocs
 * @param {string} nowIso
 * @returns {{
 *   nextState: Record<string, { url: string, sha256: string | null, length: number, last_changed_at: string, status?: string }>,
 *   stateChanged: boolean,
 *   changes: Array<{ id: string, url: string, previous_sha256: string | null, current_sha256: string, previous_length: number, current_length: number }>,
 *   skipped: Array<{ id: string, url: string, reason: string, normalized_length: number, min_content_length: number }>
 * }}
 */
export function detectDocChanges(previousState, fetchedDocs, nowIso) {
  const nextState = {};
  for (const [k, v] of Object.entries(previousState ?? {})) {
    const entry = {
      url: v.url,
      sha256: v.sha256 ?? null,
      length: v.length,
      last_changed_at: v.last_changed_at ?? v.checked_at ?? nowIso,
    };
    if (v.status) entry.status = v.status;
    nextState[k] = entry;
  }
  const changes = [];
  const skipped = [];
  let stateChanged = false;

  for (const doc of fetchedDocs) {
    const normalized =
      Array.isArray(doc.json_fields) && doc.json_fields.length > 0
        ? normalizeJsonFields(doc.text, doc.json_fields)
        : normalizeDocText(doc.text);
    const minLen = doc.min_content_length ?? DEFAULT_MIN_CONTENT_LENGTH;
    const prev = previousState?.[doc.id];

    if (doc.spa_shell_tolerant && normalized.length < minLen) {
      skipped.push({
        id: doc.id,
        url: doc.url,
        reason: "spa_shell_too_short",
        normalized_length: normalized.length,
        min_content_length: minLen,
      });
      if (!prev) {
        nextState[doc.id] = {
          url: doc.url,
          status: "spa_shell_unreadable",
          sha256: null,
          length: normalized.length,
          last_changed_at: nowIso,
        };
        stateChanged = true;
      }
      // If `prev` is already `spa_shell_unreadable` or has a valid readable hash, preserve it with zero diff.
      continue;
    }

    const sha256 = hashDocText(normalized);

    if (!prev) {
      nextState[doc.id] = {
        url: doc.url,
        sha256,
        length: normalized.length,
        last_changed_at: nowIso,
      };
      stateChanged = true;
      continue;
    }

    if (prev.sha256 !== sha256) {
      changes.push({
        id: doc.id,
        url: doc.url,
        previous_sha256: prev.sha256 ?? null,
        current_sha256: sha256,
        previous_length: prev.length ?? 0,
        current_length: normalized.length,
      });
      nextState[doc.id] = {
        url: doc.url,
        sha256,
        length: normalized.length,
        last_changed_at: nowIso,
      };
      stateChanged = true;
    } else if (prev.checked_at !== undefined) {
      // One-time migration off legacy `checked_at` field to eliminate future churn.
      stateChanged = true;
    }
  }

  return { nextState, stateChanged, changes, skipped };
}
