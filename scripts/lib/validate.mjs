/**
 * Guardrail validation for fetched IP feed payloads.
 * Rejects empty lists, malformed JSON, invalid CIDRs, and >50% prefix drops.
 */

import { extractRawPrefixes, normalizePrefixes } from "./cidr.mjs";

export const MAX_DROP_RATIO = 0.5;

/**
 * Parse and validate a raw fetched HTTP response body against the previous snapshot.
 * @param {{
 *   feedId: string,
 *   rawText: string,
 *   httpStatus: number,
 *   previousPrefixes?: string[] | null,
 *   maxDropRatio?: number
 * }} input
 * @returns {{
 *   ok: boolean,
 *   reason?: string,
 *   creationTime?: string | null,
 *   prefixes?: string[]
 * }}
 */
export function validateFeedResponse({
  feedId,
  rawText,
  httpStatus,
  previousPrefixes = null,
  maxDropRatio = MAX_DROP_RATIO,
}) {
  if (httpStatus < 200 || httpStatus >= 300) {
    return { ok: false, reason: `${feedId}: HTTP status ${httpStatus}` };
  }
  if (typeof rawText !== "string" || rawText.trim().length === 0) {
    return { ok: false, reason: `${feedId}: empty response body` };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    return {
      ok: false,
      reason: `${feedId}: JSON parse failed (${err instanceof Error ? err.message : String(err)})`,
    };
  }

  let rawPrefixes;
  try {
    rawPrefixes = extractRawPrefixes(parsed);
  } catch (err) {
    return {
      ok: false,
      reason: `${feedId}: ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  if (rawPrefixes.length === 0) {
    return { ok: false, reason: `${feedId}: prefix list is empty` };
  }

  let prefixes;
  try {
    prefixes = normalizePrefixes(rawPrefixes);
  } catch (err) {
    return {
      ok: false,
      reason: `${feedId}: invalid CIDR (${err instanceof Error ? err.message : String(err)})`,
    };
  }

  if (prefixes.length === 0) {
    return { ok: false, reason: `${feedId}: normalized prefix list is empty` };
  }

  if (Array.isArray(previousPrefixes) && previousPrefixes.length > 0) {
    const minAllowed = previousPrefixes.length * (1 - maxDropRatio);
    if (prefixes.length < minAllowed) {
      return {
        ok: false,
        reason: `${feedId}: prefix count dropped from ${previousPrefixes.length} to ${prefixes.length} (> ${Math.round(maxDropRatio * 100)}% drop guardrail triggered)`,
      };
    }
  }

  const creationTime =
    parsed.creationTime ?? parsed.creation_time ?? parsed.last_updated ?? parsed.updated_at ?? null;

  return { ok: true, creationTime: typeof creationTime === "string" ? creationTime : null, prefixes };
}
