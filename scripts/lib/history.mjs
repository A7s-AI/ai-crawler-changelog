/**
 * Incremental JSONL history helpers.
 * Only the first (baseline) record stores the full `prefixes` array.
 * Every subsequent record stores only `added`, `removed`, and summary counts.
 */

import { diffPrefixes, normalizePrefixes } from "./cidr.mjs";

/**
 * Reconstruct the latest canonical prefix array from incremental history records.
 * @param {Array<{ prefixes?: string[], added?: string[], removed?: string[] }>} records
 * @returns {string[] | null}
 */
export function reconstructLatestPrefixes(records) {
  if (!Array.isArray(records) || records.length === 0) return null;
  let current = null;
  for (const rec of records) {
    if (Array.isArray(rec.prefixes)) {
      current = new Set(rec.prefixes);
    } else if (current) {
      for (const r of rec.removed ?? []) current.delete(r);
      for (const a of rec.added ?? []) current.add(a);
    }
  }
  if (!current) return null;
  return normalizePrefixes([...current]);
}

/**
 * Append a new live snapshot delta to an incremental history list if changed.
 * Returns `{ nextRecords, changed, addedCount, removedCount, eventType }`.
 * @param {Array<any>} existing
 * @param {{
 *   dateStr: string,
 *   timestampIso: string,
 *   creationTime: string | null,
 *   prefixes: string[],
 *   summary: {
 *     prefix_count: number,
 *     ip_count: number,
 *     ipv4_prefix_count: number,
 *     ipv6_prefix_count: number,
 *     ipv6_count: string
 *   },
 *   dateSource?: string
 * }} next
 */
export function appendIncrementalSnapshot(existing, next) {
  const list = Array.isArray(existing) ? [...existing] : [];
  const dateSource = next.dateSource ?? "official_live";

  if (list.length === 0) {
    list.push({
      date: next.dateStr,
      timestamp: next.timestampIso,
      date_source: dateSource,
      event_type: "baseline",
      creation_time: next.creationTime ?? null,
      prefix_count: next.summary.prefix_count,
      ip_count: next.summary.ip_count,
      ipv4_prefix_count: next.summary.ipv4_prefix_count,
      ipv6_prefix_count: next.summary.ipv6_prefix_count,
      ipv6_count: next.summary.ipv6_count,
      added: [],
      removed: [],
      prefixes: next.prefixes,
    });
    return { nextRecords: list, changed: true, addedCount: 0, removedCount: 0, eventType: "baseline" };
  }

  const prevPrefixes = reconstructLatestPrefixes(list) ?? [];
  const { added, removed } = diffPrefixes(prevPrefixes, next.prefixes);
  if (added.length === 0 && removed.length === 0) {
    return { nextRecords: list, changed: false, addedCount: 0, removedCount: 0, eventType: "unchanged" };
  }

  // Subsequent records NEVER store the full `prefixes` array.
  list.push({
    date: next.dateStr,
    timestamp: next.timestampIso,
    date_source: dateSource,
    event_type: "update",
    creation_time: next.creationTime ?? null,
    prefix_count: next.summary.prefix_count,
    ip_count: next.summary.ip_count,
    ipv4_prefix_count: next.summary.ipv4_prefix_count,
    ipv6_prefix_count: next.summary.ipv6_prefix_count,
    ipv6_count: next.summary.ipv6_count,
    added,
    removed,
  });
  return {
    nextRecords: list,
    changed: true,
    addedCount: added.length,
    removedCount: removed.length,
    eventType: "update",
  };
}
