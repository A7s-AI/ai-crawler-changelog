import net from "node:net";

/**
 * Convert an IPv4 string to an unsigned 32-bit BigInt.
 * @param {string} ip
 * @returns {bigint}
 */
export function ipv4ToBigInt(ip) {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    throw new Error(`Invalid IPv4 address: ${ip}`);
  }
  return parts.reduce((acc, part) => (acc << 8n) + BigInt(part), 0n);
}

/**
 * Convert an IPv6 string (including compressed `::` and IPv4-mapped forms) to a 128-bit BigInt.
 * @param {string} ip
 * @returns {bigint}
 */
export function ipv6ToBigInt(ip) {
  if (net.isIPv6(ip) === false) {
    throw new Error(`Invalid IPv6 address: ${ip}`);
  }
  let normalized = ip.toLowerCase();
  if (normalized.includes(".")) {
    const lastColon = normalized.lastIndexOf(":");
    const v4 = ipv4ToBigInt(normalized.slice(lastColon + 1));
    const hi = ((v4 >> 16n) & 0xffffn).toString(16);
    const lo = (v4 & 0xffffn).toString(16);
    normalized = `${normalized.slice(0, lastColon)}:${hi}:${lo}`;
  }
  const sides = normalized.split("::");
  if (sides.length > 2) throw new Error(`Invalid IPv6 address: ${ip}`);
  const left = sides[0] ? sides[0].split(":") : [];
  const right = sides.length === 2 && sides[1] ? sides[1].split(":") : [];
  const missing = 8 - (left.length + right.length);
  if (missing < 0) throw new Error(`Invalid IPv6 address: ${ip}`);
  const groups = [...left, ...Array(missing).fill("0"), ...right];
  return groups.reduce((acc, g) => (acc << 16n) + BigInt(`0x${g || "0"}`), 0n);
}

/**
 * Parse a CIDR string into canonical range info.
 * @param {string} cidr
 * @returns {{ family: 4|6, canonical: string, start: bigint, end: bigint, maskBits: number, size: bigint }}
 */
export function parseCidr(cidr) {
  if (typeof cidr !== "string") throw new Error(`CIDR must be string: ${String(cidr)}`);
  const trimmed = cidr.trim();
  const slashIdx = trimmed.indexOf("/");
  const ipPart = slashIdx === -1 ? trimmed : trimmed.slice(0, slashIdx);
  const ipVer = net.isIP(ipPart);
  if (ipVer === 0) throw new Error(`Invalid IP in CIDR: ${trimmed}`);
  const totalBits = ipVer === 4 ? 32 : 128;
  const maskBits = slashIdx === -1 ? totalBits : Number(trimmed.slice(slashIdx + 1));
  if (!Number.isInteger(maskBits) || maskBits < 0 || maskBits > totalBits) {
    throw new Error(`Invalid prefix length in CIDR: ${trimmed}`);
  }
  const ipVal = ipVer === 4 ? ipv4ToBigInt(ipPart) : ipv6ToBigInt(ipPart);
  const hostBits = BigInt(totalBits - maskBits);
  const start = (ipVal >> hostBits) << hostBits;
  const size = 1n << hostBits;
  const end = start + size - 1n;
  const canonicalIp = ipVer === 4 ? bigIntToIpv4(start) : bigIntToIpv6(start);
  return {
    family: ipVer,
    canonical: `${canonicalIp}/${maskBits}`,
    start,
    end,
    maskBits,
    size,
  };
}

/**
 * @param {bigint} value
 * @returns {string}
 */
export function bigIntToIpv4(value) {
  const parts = [];
  for (let shift = 24n; shift >= 0n; shift -= 8n) {
    parts.push(Number((value >> shift) & 0xffn));
  }
  return parts.join(".");
}

/**
 * Canonical compressed IPv6 string (RFC 5952 style longest zero run).
 * @param {bigint} value
 * @returns {string}
 */
export function bigIntToIpv6(value) {
  const groups = [];
  for (let i = 7; i >= 0; i--) {
    groups.push(((value >> BigInt(i * 16)) & 0xffffn).toString(16));
  }
  let bestStart = -1;
  let bestLen = 1;
  let curStart = -1;
  let curLen = 0;
  for (let i = 0; i < groups.length; i++) {
    if (groups[i] === "0") {
      if (curStart === -1) curStart = i;
      curLen++;
      if (curLen > bestLen) {
        bestStart = curStart;
        bestLen = curLen;
      }
    } else {
      curStart = -1;
      curLen = 0;
    }
  }
  if (bestStart === -1) return groups.join(":");
  const left = groups.slice(0, bestStart).join(":");
  const right = groups.slice(bestStart + bestLen).join(":");
  return `${left}::${right}`;
}

/**
 * Extract CIDR prefix strings from vendor JSON formats.
 * Supports `{ prefixes: [{ ipv4Prefix }, { ipv6Prefix }, "1.2.3.0/24"] }`.
 * @param {any} payload
 * @returns {string[]}
 */
export function extractRawPrefixes(payload) {
  if (!payload || typeof payload !== "object" || !Array.isArray(payload.prefixes)) {
    throw new Error("Invalid IP feed JSON: missing prefixes array");
  }
  const out = [];
  for (const entry of payload.prefixes) {
    if (typeof entry === "string") {
      out.push(entry.trim());
    } else if (entry && typeof entry === "object") {
      if (typeof entry.ipv4Prefix === "string" && entry.ipv4Prefix.trim()) {
        out.push(entry.ipv4Prefix.trim());
      }
      if (typeof entry.ipv6Prefix === "string" && entry.ipv6Prefix.trim()) {
        out.push(entry.ipv6Prefix.trim());
      }
    }
  }
  return out;
}

/**
 * Canonicalize, deduplicate, and deterministically sort CIDR prefixes (IPv4 first, then IPv6).
 * @param {string[]} rawPrefixes
 * @returns {string[]}
 */
export function normalizePrefixes(rawPrefixes) {
  const seen = new Set();
  const parsed = [];
  for (const p of rawPrefixes) {
    const info = parseCidr(p);
    if (!seen.has(info.canonical)) {
      seen.add(info.canonical);
      parsed.push(info);
    }
  }
  parsed.sort((a, b) => {
    if (a.family !== b.family) return a.family - b.family;
    if (a.start !== b.start) return a.start < b.start ? -1 : 1;
    return a.maskBits - b.maskBits;
  });
  return parsed.map((x) => x.canonical);
}

/**
 * Merge overlapping/adjacent integer ranges and return exact total unique address count.
 * @param {Array<{ start: bigint, end: bigint }>} ranges
 * @returns {bigint}
 */
function countMergedRanges(ranges) {
  if (ranges.length === 0) return 0n;
  const sorted = [...ranges].sort((a, b) => {
    if (a.start !== b.start) return a.start < b.start ? -1 : 1;
    if (a.end !== b.end) return a.end < b.end ? -1 : 1;
    return 0;
  });
  let total = 0n;
  let curStart = sorted[0].start;
  let curEnd = sorted[0].end;
  for (let i = 1; i < sorted.length; i++) {
    const r = sorted[i];
    if (r.start <= curEnd + 1n) {
      if (r.end > curEnd) curEnd = r.end;
    } else {
      total += curEnd - curStart + 1n;
      curStart = r.start;
      curEnd = r.end;
    }
  }
  total += curEnd - curStart + 1n;
  return total;
}

/**
 * Compute exact deduplicated IPv4 and IPv6 counts for a list of CIDR prefixes.
 * Also reports naive (unmerged) IPv4 sum for transparency when overlaps exist.
 * @param {string[]} prefixes
 * @returns {{
 *   prefix_count: number,
 *   ipv4_prefix_count: number,
 *   ipv6_prefix_count: number,
 *   ip_count: number,
 *   ipv4_count: number,
 *   ipv4_unmerged_count: number,
 *   ipv6_count: string
 * }}
 */
export function summarizePrefixes(prefixes) {
  const v4 = [];
  const v6 = [];
  let v4Sum = 0n;
  for (const p of prefixes) {
    const info = parseCidr(p);
    if (info.family === 4) {
      v4.push(info);
      v4Sum += info.size;
    } else {
      v6.push(info);
    }
  }
  const v4Unique = countMergedRanges(v4);
  const v6Unique = countMergedRanges(v6);
  return {
    prefix_count: prefixes.length,
    ipv4_prefix_count: v4.length,
    ipv6_prefix_count: v6.length,
    ip_count: Number(v4Unique),
    ipv4_count: Number(v4Unique),
    ipv4_unmerged_count: Number(v4Sum),
    ipv6_count: v6Unique.toString(),
  };
}

/**
 * Test whether an IP address falls inside a CIDR prefix.
 * @param {string} ip
 * @param {string} cidr
 * @returns {boolean}
 */
export function ipInCidr(ip, cidr) {
  const ipVer = net.isIP(ip);
  if (ipVer === 0) return false;
  const info = parseCidr(cidr);
  if (info.family !== ipVer) return false;
  const val = ipVer === 4 ? ipv4ToBigInt(ip) : ipv6ToBigInt(ip);
  return val >= info.start && val <= info.end;
}

/**
 * Diff two sorted canonical prefix arrays.
 * @param {string[]} previous
 * @param {string[]} current
 * @returns {{ added: string[], removed: string[] }}
 */
export function diffPrefixes(previous, current) {
  const prevSet = new Set(previous);
  const currSet = new Set(current);
  const added = current.filter((p) => !prevSet.has(p));
  const removed = previous.filter((p) => !currSet.has(p));
  return { added, removed };
}
