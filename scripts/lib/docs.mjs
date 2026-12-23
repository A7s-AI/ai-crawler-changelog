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

function decodeEntities(text) {
  return text
    .replace(/&(?:nbsp|amp|lt|gt|quot|#39|apos);/gi, (m) => NAMED_ENTITIES[m.toLowerCase()] ?? m)
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));
}

/**
 * Normalize HTML or Markdown doc body into stable plain text to reduce spurious hash churn.
 * Strips script/style/noscript/svg/nav/header/footer/meta/comments and collapses whitespace.
 * @param {string} rawBody
 * @returns {string}
 */
export function normalizeDocText(rawBody) {
  if (typeof rawBody !== "string") return "";
  let s = rawBody;
  const mainMatch = s.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const articleMatch = s.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
  if (mainMatch && mainMatch[1].length > 200) {
    s = mainMatch[1];
  } else if (articleMatch && articleMatch[1].length > 200) {
    s = articleMatch[1];
  }
  s = s
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|template|nav|header|footer|aside)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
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

/**
 * Compare current normalized doc hashes against previous baseline state.
 * Deliberately omits `checked_at` so unchanged pages produce zero git diff.
 * Only updates `sha256`, `length`, and `last_changed_at` when content actually changes.
 * @param {Record<string, { url: string, sha256: string, length: number, last_changed_at?: string }>} previousState
 * @param {Array<{ id: string, url: string, text: string }>} fetchedDocs
 * @param {string} nowIso
 * @returns {{
 *   nextState: Record<string, { url: string, sha256: string, length: number, last_changed_at: string }>,
 *   stateChanged: boolean,
 *   changes: Array<{ id: string, url: string, previous_sha256: string, current_sha256: string, previous_length: number, current_length: number }>
 * }}
 */
export function detectDocChanges(previousState, fetchedDocs, nowIso) {
  const nextState = {};
  for (const [k, v] of Object.entries(previousState ?? {})) {
    nextState[k] = {
      url: v.url,
      sha256: v.sha256,
      length: v.length,
      last_changed_at: v.last_changed_at ?? v.checked_at ?? nowIso,
    };
  }
  const changes = [];
  let stateChanged = false;

  for (const doc of fetchedDocs) {
    const normalized = normalizeDocText(doc.text);
    const sha256 = hashDocText(normalized);
    const prev = previousState?.[doc.id];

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
        previous_sha256: prev.sha256,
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

  return { nextState, stateChanged, changes };
}
