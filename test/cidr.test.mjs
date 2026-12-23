import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizePrefixes,
  summarizePrefixes,
  diffPrefixes,
  ipInCidr,
  extractRawPrefixes,
} from "../scripts/lib/cidr.mjs";

test("extractRawPrefixes supports vendor object and string formats", () => {
  const payload = {
    prefixes: [
      { ipv4Prefix: "20.15.240.64/28" },
      { ipv6Prefix: "2001:db8::/32" },
      "192.0.2.0/24",
    ],
  };
  assert.deepEqual(extractRawPrefixes(payload), [
    "20.15.240.64/28",
    "2001:db8::/32",
    "192.0.2.0/24",
  ]);
});

test("normalizePrefixes canonicalizes, deduplicates, and sorts v4 before v6", () => {
  const input = [
    "2001:0db8:0000:0000::1/32",
    "192.0.2.5/24",
    "192.0.2.0/24",
    "198.51.100.0/25",
  ];
  assert.deepEqual(normalizePrefixes(input), [
    "192.0.2.0/24",
    "198.51.100.0/25",
    "2001:db8::/32",
  ]);
});

test("summarizePrefixes counts merged unique IPv4 addresses accurately", () => {
  const prefixes = normalizePrefixes([
    "192.0.2.0/24",
    "192.0.2.128/25", // overlaps inside /24
    "192.0.3.0/24",   // adjacent to 192.0.2.0/24
    "2001:db8::/126", // 4 IPv6 addresses
  ]);
  const stats = summarizePrefixes(prefixes);
  assert.equal(stats.prefix_count, 4);
  assert.equal(stats.ipv4_prefix_count, 3);
  assert.equal(stats.ipv6_prefix_count, 1);
  assert.equal(stats.ip_count, 512);
  assert.equal(stats.ipv4_unmerged_count, 640);
  assert.equal(stats.ipv6_count, "4");
});

test("ipInCidr checks IPv4 and IPv6 containment", () => {
  assert.equal(ipInCidr("20.15.240.65", "20.15.240.64/28"), true);
  assert.equal(ipInCidr("20.15.240.80", "20.15.240.64/28"), false);
  assert.equal(ipInCidr("2001:db8::abcd", "2001:db8::/32"), true);
  assert.equal(ipInCidr("2001:db9::1", "2001:db8::/32"), false);
  assert.equal(ipInCidr("not-an-ip", "192.0.2.0/24"), false);
});

test("diffPrefixes computes added and removed lists", () => {
  const prev = ["192.0.2.0/24", "198.51.100.0/24"];
  const curr = ["198.51.100.0/24", "203.0.113.0/24"];
  assert.deepEqual(diffPrefixes(prev, curr), {
    added: ["203.0.113.0/24"],
    removed: ["192.0.2.0/24"],
  });
});
