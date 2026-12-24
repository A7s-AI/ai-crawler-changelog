/**
 * Pure renderers for:
 * - assets/openai-combined-ipv4.svg (Apple-grade white-background borderless step chart)
 * - QUOTES.md (full verbatim quotes, exceptions, and source URLs)
 * - CHANGELOG.md
 * - changes.json
 * - feed.xml (Atom 1.0)
 * - README.md & README.zh-CN.md
 */

const REPO_URL = "https://github.com/A7s-AI/ai-crawler-changelog";
const RAW_FEED_URL = "https://raw.githubusercontent.com/A7s-AI/ai-crawler-changelog/main/feed.xml";

/** @param {unknown} value */
export function escapeXml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/** @param {unknown} value */
export function escapeMdCell(value) {
  return String(value ?? "")
    .replace(/\r?\n/g, " ")
    .replace(/\|/g, "\\|")
    .trim();
}

/** @param {string} name */
export function botAnchor(name) {
  return String(name ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** @param {number} n */
export function formatNumber(n) {
  return Number(n || 0).toLocaleString("en-US");
}

/** @param {number} n */
export function formatDelta(n) {
  if (!n) return "0";
  return n > 0 ? `+${formatNumber(n)}` : formatNumber(n);
}

/**
 * Build unified chronological change events from per-feed incremental JSONL history.
 * @param {Record<string, { label: string, vendor: string, source_url: string }>} feedMetaById
 * @param {Record<string, Array<any>>} historyByFeed
 */
export function buildChangeEvents(feedMetaById, historyByFeed) {
  const events = [];
  for (const [feedId, records] of Object.entries(historyByFeed)) {
    const meta = feedMetaById[feedId] ?? { label: feedId, vendor: "", source_url: "" };
    const sorted = [...records].sort((a, b) => {
      const ka = a.timestamp || a.date;
      const kb = b.timestamp || b.date;
      return ka < kb ? -1 : ka > kb ? 1 : 0;
    });
    for (let i = 0; i < sorted.length; i++) {
      const cur = sorted[i];
      const prev = i > 0 ? sorted[i - 1] : null;
      const added = Array.isArray(cur.added) ? cur.added : [];
      const removed = Array.isArray(cur.removed) ? cur.removed : [];
      const ipDelta = prev ? cur.ip_count - prev.ip_count : 0;
      const prefixDelta = prev ? cur.prefix_count - prev.prefix_count : 0;
      events.push({
        id: `${feedId}:${cur.date}:${cur.source_commit ?? cur.digest ?? cur.creation_time ?? i}`,
        feed_id: feedId,
        feed_label: meta.label,
        vendor: meta.vendor,
        source_url: meta.source_url,
        date: cur.date,
        timestamp: cur.timestamp ?? `${cur.date}T00:00:00Z`,
        date_source: cur.date_source ?? "official_live",
        event_type: cur.event_type ?? (prev ? "update" : "baseline"),
        prefix_count: cur.prefix_count,
        prefix_delta: prefixDelta,
        ip_count: cur.ip_count,
        ip_delta: ipDelta,
        ipv6_count: cur.ipv6_count ?? "0",
        added_count: added.length,
        removed_count: removed.length,
        added,
        removed,
        creation_time: cur.creation_time ?? null,
        source_commit: cur.source_commit ?? null,
      });
    }
  }
  events.sort((a, b) => {
    if (a.date !== b.date) return a.date > b.date ? -1 : 1;
    if (a.timestamp !== b.timestamp) return a.timestamp > b.timestamp ? -1 : 1;
    return a.feed_id.localeCompare(b.feed_id);
  });
  return events;
}

function computeNiceTicks(maxVal) {
  const safeMax = Math.max(maxVal, 10);
  const rawStep = safeMax / 4;
  const mag = 10 ** Math.floor(Math.log10(rawStep));
  const norm = rawStep / mag;
  let step;
  if (norm <= 1) step = 1 * mag;
  else if (norm <= 2) step = 2 * mag;
  else if (norm <= 2.5) step = 2.5 * mag;
  else if (norm <= 5) step = 5 * mag;
  else step = 10 * mag;
  const niceMax = Math.ceil(safeMax / step) * step;
  const ticks = [];
  for (let v = 0; v <= niceMax + step * 0.01; v += step) {
    ticks.push(Math.round(v));
  }
  return { max: niceMax, ticks };
}

/**
 * Render an Apple-grade white-background, borderless step chart for combined OpenAI IPv4 history
 * (`gptbot.json` + `searchbot.json` + `chatgpt-user.json`), starting from `chartStartDate` (`2025-02-25`).
 * Highlights major jump nodes (e.g. `2026-06-16` +32,768 `9.129.0.0/17` and `2026-10-20` +32,768 `9.129.0.0/16`).
 * @param {Array<{ date: string, ip_count: number, prefix_count: number, added?: string[], removed?: string[], date_source?: string }>} records
 * @param {{ chart_start_date?: string, major_jumps?: Array<{ date: string, ip_delta: number, ip_count: number, added?: string[] }> }} [meta]
 */
export function renderOpenAiCombinedSvg(records, meta = {}) {
  const width = 920;
  const height = 400;
  const pad = { top: 88, right: 72, bottom: 60, left: 74 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const startDate = meta.chart_start_date ?? "2025-02-25";

  const sorted = [...records]
    .filter((r) => typeof r.date === "string" && r.date >= startDate && typeof r.ip_count === "number")
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.ip_count - b.ip_count));

  if (sorted.length === 0) {
    return [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="OpenAI combined IPv4 addresses">`,
      `  <rect width="${width}" height="${height}" fill="#ffffff"/>`,
      `  <text x="${pad.left}" y="${height / 2}" fill="#6e6e73" font-family="-apple-system,BlinkMacSystemFont,'SF Pro Text','Helvetica Neue',Arial,sans-serif" font-size="15">No OpenAI combined IPv4 history loaded yet.</text>`,
      `</svg>`,
      "",
    ].join("\n");
  }

  const times = sorted.map((r) => Date.parse(`${r.date}T00:00:00Z`));
  const minT = Math.min(...times);
  const maxT = Math.max(...times);
  const spanT = Math.max(maxT - minT, 86_400_000);
  const maxIp = Math.max(...sorted.map((r) => r.ip_count));
  const { max: yMax, ticks: yTicks } = computeNiceTicks(maxIp * 1.15);

  const xOf = (t) => pad.left + ((t - minT) / spanT) * plotW;
  const yOf = (v) => pad.top + plotH - (v / yMax) * plotH;

  const pts = sorted.map((r, i) => ({
    ...r,
    x: xOf(times[i]),
    y: yOf(r.ip_count),
    t: times[i],
  }));

  const lineParts = [`M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`];
  for (let i = 1; i < pts.length; i++) {
    lineParts.push(`L ${pts[i].x.toFixed(1)} ${pts[i - 1].y.toFixed(1)}`);
    lineParts.push(`L ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`);
  }
  const linePath = lineParts.join(" ");
  const baselineY = pad.top + plotH;
  const areaPath = `${linePath} L ${pts.at(-1).x.toFixed(1)} ${baselineY.toFixed(1)} L ${pts[0].x.toFixed(1)} ${baselineY.toFixed(1)} Z`;

  const xTickCount = 6;
  const xTicks = [];
  for (let i = 0; i < xTickCount; i++) {
    const t = minT + (spanT * i) / (xTickCount - 1);
    const d = new Date(t);
    const label = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    xTicks.push({ x: xOf(t), label });
  }

  const gridLines = yTicks
    .map((tick) => {
      const y = yOf(tick).toFixed(1);
      return [
        `    <line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}" stroke="${tick === 0 ? "#d2d2d7" : "#ececef"}" stroke-width="1"/>`,
        `    <text x="${pad.left - 12}" y="${(Number(y) + 4).toFixed(1)}" text-anchor="end" fill="#6e6e73" font-size="12" font-variant-numeric="tabular-nums">${escapeXml(formatNumber(tick))}</text>`,
      ].join("\n");
    })
    .join("\n");

  const xLabels = xTicks
    .map(
      (tk) =>
        `    <text x="${tk.x.toFixed(1)}" y="${baselineY + 24}" text-anchor="middle" fill="#6e6e73" font-size="12" font-variant-numeric="tabular-nums">${escapeXml(tk.label)}</text>`
    )
    .join("\n");

  // Annotate major jump nodes (e.g. 2026-06-16 & 2026-10-20) cleanly without label collision.
  const jumpDates = new Map((meta.major_jumps ?? []).map((j) => [j.date, j]));
  const callouts = [];
  const jumpList = [...jumpDates.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
  jumpList.forEach((j, idx) => {
    const pt = pts.find((p) => p.date === j.date && p.ip_count === j.ip_count) ?? pts.find((p) => p.date === j.date);
    if (!pt) return;
    const addedPrefix = (j.added ?? [])[0] ?? "";
    const labelText = `${j.date} (${formatDelta(j.ip_delta)}${addedPrefix ? `, ${addedPrefix}` : ""})`;
    const isLast = idx === jumpList.length - 1;
    const labelX = isLast ? pt.x - 10 : pt.x - 8;
    const labelY = isLast ? Math.max(pad.top + 14, pt.y - 16) : Math.max(pad.top + 38, pt.y - 16);
    const anchor = "end";
    callouts.push(
      `    <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="4.8" fill="#0071e3" stroke="#ffffff" stroke-width="2"><title>${escapeXml(labelText)}</title></circle>`,
      `    <line x1="${pt.x.toFixed(1)}" y1="${(pt.y - 5).toFixed(1)}" x2="${pt.x.toFixed(1)}" y2="${(labelY + 4).toFixed(1)}" stroke="#0071e3" stroke-width="1" stroke-dasharray="2 2" opacity="0.65"/>`,
      `    <text x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="${anchor}" fill="#1d1d1f" font-size="11.5" font-weight="600" font-variant-numeric="tabular-nums">${escapeXml(labelText)}</text>`
    );
  });

  const first = pts[0];
  const last = pts.at(-1);
  const subtitle = `All 3 OpenAI crawler lists combined (gptbot + searchbot + chatgpt-user, IPv4) · ${first.date} (${formatNumber(first.ip_count)}) → ${last.date} (${formatNumber(last.ip_count)})`;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="chart-title chart-desc">`,
    `  <title id="chart-title">OpenAI Combined Crawler IPv4 Addresses</title>`,
    `  <desc id="chart-desc">${escapeXml(`Step chart of OpenAI combined IPv4 addresses across gptbot.json, searchbot.json, and chatgpt-user.json from ${first.date} (${formatNumber(first.ip_count)}) to ${last.date} (${formatNumber(last.ip_count)}).`)}</desc>`,
    `  <defs>`,
    `    <linearGradient id="oai-area" x1="0" y1="0" x2="0" y2="1">`,
    `      <stop offset="0%" stop-color="#0071e3" stop-opacity="0.14"/>`,
    `      <stop offset="100%" stop-color="#0071e3" stop-opacity="0.01"/>`,
    `    </linearGradient>`,
    `  </defs>`,
    `  <rect width="${width}" height="${height}" fill="#ffffff"/>`,
    `  <g font-family="-apple-system,BlinkMacSystemFont,'SF Pro Display','SF Pro Text','Helvetica Neue',Arial,sans-serif">`,
    `    <text x="${pad.left}" y="34" fill="#1d1d1f" font-size="20" font-weight="600" letter-spacing="-0.02em">OpenAI Combined Crawler IPv4 Addresses</text>`,
    `    <text x="${pad.left}" y="56" fill="#6e6e73" font-size="12.5">${escapeXml(subtitle)}</text>`,
    gridLines,
    `    <path d="${areaPath}" fill="url(#oai-area)"/>`,
    `    <path d="${linePath}" fill="none" stroke="#0071e3" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`,
    `    <circle cx="${first.x.toFixed(1)}" cy="${first.y.toFixed(1)}" r="3.5" fill="#ffffff" stroke="#0071e3" stroke-width="1.8"><title>${escapeXml(`${first.date} · ${formatNumber(first.ip_count)} IPv4`)}</title></circle>`,
    `    <circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="4.2" fill="#0071e3" stroke="#ffffff" stroke-width="1.8"><title>${escapeXml(`${last.date} · ${formatNumber(last.ip_count)} IPv4`)}</title></circle>`,
    `    <text x="${(first.x + 8).toFixed(1)}" y="${(first.y - 10).toFixed(1)}" fill="#6e6e73" font-size="11.5" font-variant-numeric="tabular-nums">${escapeXml(formatNumber(first.ip_count))}</text>`,
    `    <text x="${(last.x + 8).toFixed(1)}" y="${(last.y + 4).toFixed(1)}" fill="#0071e3" font-size="12" font-weight="600" font-variant-numeric="tabular-nums">${escapeXml(formatNumber(last.ip_count))}</text>`,
    ...callouts,
    xLabels,
    `    <text x="${pad.left}" y="${height - 12}" fill="#86868b" font-size="11">Source: lord-alfred/ipranges (openai/ipv4.txt, CC0-1.0). Dates are source_first_seen, not OpenAI publish dates. Series plotted from ${escapeXml(startDate)}.</text>`,
    `  </g>`,
    `</svg>`,
    "",
  ].join("\n");
}

/**
 * Render QUOTES.md with full verbatim quotes, exceptions, former-name notes,
 * shared AI training preference signal quotes, and official links.
 * @param {Array<any>} bots
 * @param {Array<any>} [verifiedNotes]
 * @param {any} [trainingSignal]
 */
export function renderQuotesMd(bots, verifiedNotes = [], trainingSignal = null) {
  const lines = [
    "# Verified Vendor Quotes & Exceptions",
    "",
    "Every quote below is checked against its live official source page by `npm run verify:quotes` (`scripts/verify-quotes.mjs`), except quotes marked `Manually verified` (标了 `Manually verified` 的除外).",
    "",
    "## Crawler `robots.txt` Statements",
    "",
  ];

  for (const bot of bots) {
    const anchor = botAnchor(bot.name);
    lines.push(`<a id="${anchor}"></a>`);
    lines.push(`### ${bot.vendor} — \`${bot.name}\``);
    lines.push("");
    lines.push(`- **Purpose**: \`${bot.purpose}\``);
    lines.push(`- **User-Agent token**: \`${bot.user_agent}\``);
    const labelMap = { yes: "Yes", may_ignore: "May ignore", not_stated: "Not stated" };
    const robotsText = bot.ignores_wildcard_robots ? "Yes, except `*`" : (labelMap[bot.respects_robots_txt] ?? bot.respects_robots_txt);
    lines.push(`- **Respects \`robots.txt\`**: ${robotsText}`);
    if (bot.docs_url) {
      lines.push(`- **Official documentation**: ${bot.docs_url}`);
    } else {
      lines.push(`- **Official documentation**: No official documentation found / 没有找到官方说明`);
    }
    if (bot.ip_list_url) {
      lines.push(`- **IP list**: ${bot.ip_list_url}`);
    }
    if (bot.robots_quote && bot.robots_source_url) {
      lines.push(`- **Verbatim quote**: > "${bot.robots_quote}"`);
      lines.push(`- **Quote source**: ${bot.robots_source_url}`);
    } else if (!bot.docs_url) {
      lines.push(`- **Quote**: No official documentation found / 没有找到官方说明.`);
    } else {
      lines.push(`- **Quote**: Not stated on the verified official page.`);
    }
    if (bot.ignores_wildcard_robots) {
      lines.push(`- **Wildcard \`*\` exception**: ${bot.wildcard_note ?? "Ignores global User-agent: * rules."}`);
      if (bot.wildcard_quote && bot.wildcard_source_url) {
        lines.push(`  - Verbatim quote: > "${bot.wildcard_quote}"`);
        lines.push(`  - Source: ${bot.wildcard_source_url}`);
      }
    }
    if (bot.note) {
      lines.push(`- **Additional note**: ${bot.note}`);
      if (bot.note_quote && bot.note_source_url) {
        lines.push(`  - Verbatim quote: > "${bot.note_quote}"`);
        lines.push(`  - Source: ${bot.note_source_url}`);
      }
    }
    lines.push("");
  }

  if (trainingSignal) {
    lines.push(`## Shared AI Training Preference Signal (\`${trainingSignal.token}\`)`);
    lines.push("");
    lines.push(`Last verified: \`${trainingSignal.last_verified}\`.`);
    lines.push("");

    if (trainingSignal.draft) {
      const d = trainingSignal.draft;
      lines.push(`<a id="shared-signal-draft"></a>`);
      lines.push(`### IETF Internet-Draft — \`${d.id}\``);
      lines.push("");
      const publishedDetail = d.first_published_date
        ? `first published \`${d.first_published_date}\`, updated to revision 01 on \`${d.published_date}\`, expires \`${d.expires_date}\``
        : `published \`${d.published_date}\`, expires \`${d.expires_date}\``;
      lines.push(`- **Status**: ${d.status} (${publishedDetail} — work in progress, not a finalized standard)`);
      lines.push(`- **Source**: ${d.url}`);
      for (const q of d.quotes ?? []) {
        lines.push(`- **${q.label}**:`);
        lines.push(`  > "${q.quote}"`);
        lines.push(`  - Source: ${q.source_url}`);
      }
      lines.push("");
    }

    for (const v of trainingSignal.vendors ?? []) {
      lines.push(`<a id="shared-signal-${botAnchor(v.id)}"></a>`);
      lines.push(`### ${v.vendor} — \`${trainingSignal.token}\``);
      lines.push("");
      lines.push(`- **Recognized now**: ${v.recognizes_now_en}`);
      lines.push(`- **Effective date**: ${v.effective_date_en}`);
      lines.push(`- **Last verified**: \`${v.last_verified}\``);
      for (const q of v.quotes ?? []) {
        if (q.anchor) {
          lines.push(`<a id="${botAnchor(q.anchor)}"></a>`);
        }
        lines.push(`- **${q.label}**:`);
        lines.push(`  > "${q.quote}"`);
        lines.push(`  - Source: ${q.source_url}`);
        if (q.manual_browser_verified) {
          const verifiedDate = q.verified_date ?? v.last_verified ?? trainingSignal.last_verified;
          lines.push(
            `  - Verification note: Manually verified in browser on ${verifiedDate}; unreadable by automated fetch (${verifiedDate} 在浏览器里人工核对，程序抓不到).`
          );
        }
      }
      lines.push("");
    }

    if (Array.isArray(trainingSignal.microsoft_legacy_timeline) && trainingSignal.microsoft_legacy_timeline.length > 0) {
      lines.push(`<a id="microsoft-legacy-timeline"></a>`);
      lines.push("### Microsoft Legacy Tags (`NoArchive` / `NoCache`) Retirement Timeline");
      lines.push("");
      for (const step of trainingSignal.microsoft_legacy_timeline) {
        lines.push(`<a id="${botAnchor(step.id)}"></a>`);
        lines.push(`- **${step.date}** — ${step.event_en}`);
        lines.push(`  > "${step.quote}"`);
        const faqRef = step.faq_anchor ? ` · Related manual quote: [FAQ](#${botAnchor(step.faq_anchor)})` : "";
        lines.push(`  - Source: ${step.source_url}${faqRef}`);
      }
      lines.push("");
    }
  }

  if (verifiedNotes.length > 0) {
    lines.push("## Additional Verified Documentation Notes");
    lines.push("");
    for (const n of verifiedNotes) {
      lines.push(`<a id="${botAnchor(n.id)}"></a>`);
      lines.push(`### ${n.date} — ${n.vendor}: ${n.title}`);
      lines.push("");
      lines.push(`> "${n.quote}"`);
      lines.push("");
      lines.push(`Source: ${n.source_url}`);
      lines.push("");
    }
  }

  return lines.join("\n");
}

/**
 * Build machine-readable changes.json object.
 */
export function buildChangesJson(events, { generatedAt, feedsCount, botsCount, verifiedNotes = [] }) {
  const out = {
    schema_version: "1.0",
    generated_at: generatedAt,
    feeds_count: feedsCount,
    bots_count: botsCount,
    total_events: events.length,
    changes: events.map((ev) => ({
      id: ev.id,
      feed_id: ev.feed_id,
      feed_label: ev.feed_label,
      vendor: ev.vendor,
      source_url: ev.source_url,
      date: ev.date,
      timestamp: ev.timestamp,
      date_source: ev.date_source,
      event_type: ev.event_type,
      prefix_count: ev.prefix_count,
      prefix_delta: ev.prefix_delta,
      ip_count: ev.ip_count,
      ip_delta: ev.ip_delta,
      ipv6_count: ev.ipv6_count,
      added_count: ev.added_count,
      removed_count: ev.removed_count,
      added: ev.added,
      removed: ev.removed,
      creation_time: ev.creation_time,
      source_commit: ev.source_commit,
    })),
  };
  if (Array.isArray(verifiedNotes) && verifiedNotes.length > 0) {
    out.documentation_notes = verifiedNotes.map((n) => ({
      id: n.id,
      date: n.date,
      added_date: n.added_date ?? null,
      vendor: n.vendor,
      title: n.title,
      title_zh: n.title_zh ?? null,
      source_url: n.source_url,
      quote: n.quote,
    }));
  }
  return out;
}

/**
 * Render CHANGELOG.md.
 */
export function renderChangelogMd(events, { generatedAt, verifiedNotes = [] }) {
  const lines = [
    "# AI Crawler Changelog",
    "",
    "Chronological record of observed changes across official AI crawler IP range lists and verified vendor documentation.",
    "",
    `- Generated: \`${generatedAt}\``,
    `- Date labels: \`official_live\` = fetched directly from the vendor's published JSON; \`source_first_seen\` = first recorded date in [lord-alfred/ipranges](https://github.com/lord-alfred/ipranges) (CC0-1.0, combined OpenAI IPv4 only); \`wayback_first_seen\` = first seen in the Wayback Machine.`,
    "",
  ];

  if (Array.isArray(verifiedNotes) && verifiedNotes.length > 0) {
    const sortedNotes = [...verifiedNotes].sort((a, b) => {
      const da = a.date.length === 7 ? `${a.date}-01` : a.date;
      const db = b.date.length === 7 ? `${b.date}-01` : b.date;
      if (da !== db) return da > db ? -1 : 1;
      return a.id.localeCompare(b.id);
    });
    lines.push("## Verified Documentation Changes");
    lines.push("");
    lines.push("| Date | Vendor | Change | Source & Verbatim Quote |");
    lines.push("| --- | --- | --- | --- |");
    for (const n of sortedNotes) {
      lines.push(
        `| ${escapeMdCell(n.date)} | ${escapeMdCell(n.vendor)} | ${escapeMdCell(n.title)} | [source](${n.source_url}) · [quote](./QUOTES.md#${botAnchor(n.id)}) |`
      );
    }
    lines.push("");
  }

  lines.push("## Observed Events");
  lines.push("");
  lines.push("| Date | Source | Feed | Prefixes | IPv4 IPs | Added / Removed |");
  lines.push("| --- | --- | --- | ---: | ---: | --- |");
  for (const ev of events) {
    const srcLabel =
      ev.date_source === "source_first_seen"
        ? "Source first seen"
        : ev.date_source === "wayback_first_seen"
          ? "Wayback first seen"
          : "Official live";
    const prefixText =
      ev.event_type === "baseline"
        ? `${formatNumber(ev.prefix_count)} (baseline)`
        : `${formatNumber(ev.prefix_count)} (${formatDelta(ev.prefix_delta)})`;
    const ipText =
      ev.event_type === "baseline"
        ? formatNumber(ev.ip_count)
        : `${formatNumber(ev.ip_count)} (${formatDelta(ev.ip_delta)})`;
    const diffText =
      ev.event_type === "baseline" ? "initial snapshot" : `+${ev.added_count} / -${ev.removed_count}`;
    lines.push(
      `| ${ev.date} | ${srcLabel} | ${escapeMdCell(ev.feed_label)} (\`${ev.feed_id}\`) | ${prefixText} | ${ipText} | ${diffText} |`
    );
  }
  lines.push("");
  return lines.join("\n");
}

/**
 * Render valid Atom 1.0 feed XML (`feed.xml`), combining IP range events and verified documentation notes.
 * Entries and top-level `<updated>` are ordered by `<updated>` descending (`added_date` for documentation notes,
 * while `<published>` preserves the original announcement date). Entry `<id>` values remain unchanged.
 */
export function renderAtomFeedXml(events, { generatedAt, siteUrl = REPO_URL, feedUrl = RAW_FEED_URL, verifiedNotes = [] }) {
  const combined = [];

  for (const ev of events) {
    const title =
      ev.event_type === "baseline"
        ? `${ev.feed_label}: baseline ${formatNumber(ev.ip_count)} IPv4 IPs (${ev.prefix_count} prefixes)`
        : `${ev.feed_label}: ${formatDelta(ev.ip_delta)} IPv4 IPs (+${ev.added_count}/-${ev.removed_count} prefixes)`;
    const summary = [
      `Date: ${ev.date} (${ev.date_source})`,
      `Prefixes: ${ev.prefix_count} (${formatDelta(ev.prefix_delta)})`,
      `IPv4 addresses: ${formatNumber(ev.ip_count)} (${formatDelta(ev.ip_delta)})`,
      `Added: ${ev.added_count}, Removed: ${ev.removed_count}`,
      `Source: ${ev.source_url}`,
    ].join(" | ");
    combined.push({
      sortUpdated: ev.timestamp,
      sortTie: `1:${ev.id}`,
      id: `tag:ai-crawler-changelog,2026:${ev.id}`,
      title,
      href: ev.source_url,
      published: null,
      updated: ev.timestamp,
      summary,
    });
  }

  for (const note of verifiedNotes ?? []) {
    const eventIsoDate = note.date.length === 7 ? `${note.date}-01` : note.date;
    const publishedTs = `${eventIsoDate}T00:00:00Z`;
    const addedIsoDate = note.added_date
      ? note.added_date.length === 7
        ? `${note.added_date}-01`
        : note.added_date
      : eventIsoDate;
    const updatedTs = `${addedIsoDate}T00:00:00Z`;
    const quoteUrl = `${siteUrl}/blob/main/QUOTES.md#${botAnchor(note.id)}`;
    const summary = [
      `Date: ${note.date} (verified_documentation)`,
      `Vendor: ${note.vendor}`,
      `Quote: "${note.quote}"`,
      `Source: ${note.source_url}`,
      `Quotes: ${quoteUrl}`,
    ].join(" | ");
    combined.push({
      sortUpdated: updatedTs,
      sortTie: `0:${note.id}`,
      id: `tag:ai-crawler-changelog,2026:note:${note.id}`,
      title: `${note.vendor}: ${note.title}`,
      href: note.source_url,
      published: publishedTs,
      updated: updatedTs,
      summary,
    });
  }

  combined.sort((a, b) => {
    if (a.sortUpdated !== b.sortUpdated) return a.sortUpdated > b.sortUpdated ? -1 : 1;
    return a.sortTie < b.sortTie ? -1 : a.sortTie > b.sortTie ? 1 : 0;
  });

  const recent = combined.slice(0, 50);
  const updated = recent[0]?.updated || generatedAt;
  const entries = recent
    .map((item) =>
      [
        `  <entry>`,
        `    <id>${escapeXml(item.id)}</id>`,
        `    <title>${escapeXml(item.title)}</title>`,
        `    <link rel="alternate" href="${escapeXml(item.href)}"/>`,
        ...(item.published ? [`    <published>${escapeXml(item.published)}</published>`] : []),
        `    <updated>${escapeXml(item.updated)}</updated>`,
        `    <summary type="text">${escapeXml(item.summary)}</summary>`,
        `  </entry>`,
      ].join("\n")
    )
    .join("\n");

  return [
    `<?xml version="1.0" encoding="utf-8"?>`,
    `<feed xmlns="http://www.w3.org/2005/Atom">`,
    `  <id>${escapeXml(siteUrl)}/feed.xml</id>`,
    `  <title>AI Crawler Changelog</title>`,
    `  <subtitle>Daily verified changes to official AI crawler IP range lists and vendor documentation.</subtitle>`,
    `  <link rel="self" type="application/atom+xml" href="${escapeXml(feedUrl)}"/>`,
    `  <link rel="alternate" href="${escapeXml(siteUrl)}"/>`,
    `  <updated>${escapeXml(updated)}</updated>`,
    entries,
    `</feed>`,
    "",
  ].join("\n");
}

function buildVerifySnippet(lang) {
  const commentVerify =
    lang === "zh"
      ? "// 核验一个来访 IP 是否属于官方 GPTBot 名单（零外部依赖，Node.js 22+）"
      : "// Verify whether a visitor IP belongs to the official GPTBot IP list (zero deps, Node.js 22+)";
  return [
    "```js",
    'import fs from "node:fs";',
    'import net from "node:net";',
    "",
    commentVerify,
    'const gptbot = JSON.parse(fs.readFileSync("data/ip/openai-gptbot.json", "utf8"));',
    "",
    "function ipv4ToInt(ip) {",
    '  return ip.split(".").reduce((acc, oct) => (acc << 8n) + BigInt(oct), 0n);',
    "}",
    "",
    "function isInCidrV4(ip, cidr) {",
    '  const [base, bitsStr] = cidr.split("/");',
    "  const shift = BigInt(32 - Number(bitsStr));",
    "  return (ipv4ToInt(ip) >> shift) === (ipv4ToInt(base) >> shift);",
    "}",
    "",
    "export function isOfficialGptBot(ip) {",
    "  if (net.isIPv4(ip) === false) return false;",
    '  return gptbot.prefixes.some((cidr) => !cidr.includes(":") && isInCidrV4(ip, cidr));',
    "}",
    "",
    'console.log(isOfficialGptBot("4.227.36.1"));',
    "```",
  ].join("\n");
}

function renderFiveColumnBotTable(bots, lang) {
  const header =
    lang === "zh"
      ? [
          "| 厂商 | 名称 | 用途 | 守不守 `robots.txt` | IP 名单 |",
          "| --- | --- | --- | --- | --- |",
        ]
      : [
          "| Vendor | Name | Purpose | `robots.txt` | IP List |",
          "| --- | --- | --- | --- | --- |",
        ];
  const labelEn = { yes: "Yes", may_ignore: "May ignore", not_stated: "Not stated" };
  const labelZh = { yes: "遵守", may_ignore: "可能忽略", not_stated: "未说明" };

  const rows = bots.map((b) => {
    const anchor = botAnchor(b.name);
    const robotsLabel = b.ignores_wildcard_robots
      ? lang === "zh"
        ? "遵守（`*` 除外）"
        : "Yes, except `*`"
      : lang === "zh"
        ? labelZh[b.respects_robots_txt]
        : labelEn[b.respects_robots_txt];
    const robotsCell = `[${robotsLabel ?? b.respects_robots_txt}](./QUOTES.md#${anchor})`;
    const ipCell = b.ip_list_url ? `[JSON](${b.ip_list_url})` : "—";
    return `| ${escapeMdCell(b.vendor)} | \`${escapeMdCell(b.name)}\` | ${escapeMdCell(b.purpose)} | ${robotsCell} | ${ipCell} |`;
  });
  return [...header, ...rows].join("\n");
}

function renderFeedCoverageTable(feeds, lang) {
  const header =
    lang === "zh"
      ? [
          "| Feed ID | 厂商 | 状态 | 前缀数 | IPv4 地址数 | IPv6 前缀数 | 官方名单日期 (`creationTime`) | 我们看到的最近一次变化 |",
          "| --- | --- | --- | ---: | ---: | ---: | --- | --- |",
        ]
      : [
          "| Feed ID | Vendor | Status | Prefixes | IPv4 IPs | IPv6 Prefixes | Official List Date (`creationTime`) | Last Observed Change |",
          "| --- | --- | --- | ---: | ---: | ---: | --- | --- |",
        ];
  const rows = feeds.map((f) => {
    const snap = f.snapshot;
    const status = snap ? "mirror" : f.unavailable_reason ? "unavailable" : "pending";
    const created = snap?.creation_time ?? "—";
    const lastObs = f.last_observed_change ?? "";
    return `| \`${f.id}\` | ${escapeMdCell(f.vendor)} | ${status} | ${snap ? formatNumber(snap.prefix_count) : "—"} | ${snap ? formatNumber(snap.ip_count) : "—"} | ${snap ? formatNumber(snap.ipv6_prefix_count) : "—"} | ${escapeMdCell(created)} | ${escapeMdCell(lastObs)} |`;
  });
  return [...header, ...rows].join("\n");
}

function renderSharedTrainingSignalSection(trainingSignal, lang) {
  if (!trainingSignal || !Array.isArray(trainingSignal.vendors) || trainingSignal.vendors.length === 0) {
    return [];
  }
  const d = trainingSignal.draft;
  const token = trainingSignal.token ?? "__usage_ai-training";
  const lastVerified = trainingSignal.last_verified ?? "2026-12-24";

  if (lang === "zh") {
    const lines = [
      `## 谁认这条共同规则（\`${token}\`）`,
      "",
      `2026-10-30，Anthropic、Microsoft、Google、OpenAI 四家同时宣布支持在 \`robots.txt\` 中使用共享 AI 训练偏好标记 \`${token}\`：`,
      "",
      "```txt",
      `User-agent: ${token}`,
      "Disallow: /",
      "```",
      "",
      "- **`User-agent: *` 不算表态**：按草案要求，通配符组 `*` 不得被解释为匹配该标记，必须单独写 `User-agent: __usage_ai-training` 这组（[草案原文](./QUOTES.md#shared-signal-draft)）。",
      "- **它只管用途，不管抓取**：这是内容用途偏好信号，而非爬虫抓取指令，靠各家自觉遵守；要限制抓取仍需在 `robots.txt` 里按具体爬虫名写规则。",
      `- **目前仍是一份草案，不是正式标准**：对应 IETF AIPREF 工作组互联网草案 [\`${d.id}\`](${d.url})（${d.first_published_date ?? "2026-10-30"} 发布第一版，${d.published_date} 更新为第 01 版，规则没变，**${d.expires_date} 到期**），随时可能修改或替换。`,
      "",
      `${lastVerified} 人工读过；之后每天自动比对，官方页面一变就提醒`,
      "",
      "| 厂商 | 现在认吗 | 从哪天起 | 同时写了自家名字，听谁的 | 会顺带影响什么 | 原文 |",
      "| --- | --- | --- | --- | --- | --- |",
    ];
    for (const v of trainingSignal.vendors) {
      const anchor = `shared-signal-${botAnchor(v.id)}`;
      lines.push(
        `| ${escapeMdCell(v.vendor_zh ?? v.vendor)} | ${escapeMdCell(v.recognizes_now_zh)} | ${escapeMdCell(v.effective_date_zh)} | ${escapeMdCell(v.precedence_short_zh)} | ${escapeMdCell(v.side_effects_zh)} | [原文](./QUOTES.md#${anchor}) |`
      );
    }

    lines.push("");
    lines.push("### 各家细则");
    lines.push("");
    for (const v of trainingSignal.vendors) {
      const anchor = `shared-signal-${botAnchor(v.id)}`;
      lines.push(`- **${v.vendor_zh ?? v.vendor}**：${v.details_zh}（[原文](./QUOTES.md#${anchor})）`);
    }

    lines.push("");
    lines.push(
      "> **微软 Bing 迁移提醒（两页官方说法不一致）**："
    );
    lines.push(
      "> - 公告（[Bing 博客](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/)，自动核对）说的是整站旧标签都不再看：*\"If we detect new AI Training or AI Grounding preferences on a site, we will disregard any NoArchive and NoCache preferences that may remain on that site.\"*（[原文](./QUOTES.md#shared-signal-microsoft-bing)）"
    );
    lines.push(
      "> - 常见问题第 20 条（[Bing FAQ](https://www.bing.com/webmasters/help/new-ai-preferences-2t1cc16d)，2026-12-24 浏览器人工核对）说的是只对新设置管到的那一项不再看：*\"For the corresponding training or grounding use covered by a new preference, Microsoft disregards NoArchive and NoCache and will go back to the original definitions of these terms in traditional search.\"*（[原文](./QUOTES.md#bing-faq-q20)）"
    );
    lines.push(
      "> - **结论**：两页官方说法不同。**最稳的做法是训练和引用一起写。只写训练、也没在站长工具登记临时设置的，引用最晚在 2027-03-01 之后会变成允许。**"
    );

    if (Array.isArray(trainingSignal.microsoft_legacy_timeline) && trainingSignal.microsoft_legacy_timeline.length > 0) {
      lines.push("");
      lines.push("### 微软旧标签（`NoArchive` / `NoCache`）停用时间线");
      lines.push("");
      lines.push("| 日期 | 节点说明 | 来源与原文 |");
      lines.push("| --- | --- | --- |");
      for (const step of trainingSignal.microsoft_legacy_timeline) {
        const faqLink = step.faq_anchor ? ` · [常见问题第 18 条](./QUOTES.md#${botAnchor(step.faq_anchor)})` : "";
        lines.push(
          `| ${escapeMdCell(step.date)} | ${escapeMdCell(step.event_zh)} | [官方博客](${step.source_url}) · [引文](./QUOTES.md#${botAnchor(step.id)})${faqLink} |`
        );
      }
    }
    return lines;
  }

  const lines = [
    `## Who Recognizes the Shared AI Training Signal (\`${token}\`)`,
    "",
    `On 2026-10-30, Anthropic, Microsoft, Google, and OpenAI announced support for a shared AI training preference token (\`${token}\`) in \`robots.txt\`:`,
    "",
    "```txt",
    `User-agent: ${token}`,
    "Disallow: /",
    "```",
    "",
    "- **`User-agent: *` does not count**: Per the draft, wildcard `*` groups MUST NOT be interpreted as matching the policy token—you must write an explicit `User-agent: __usage_ai-training` group ([draft quotes](./QUOTES.md#shared-signal-draft)).",
    "- **Usage preference only, not a crawl block**: It expresses how content may be used rather than stopping crawlers from fetching, and relies on voluntary compliance. To restrict crawling itself, keep crawler-specific `robots.txt` rules.",
    `- **Still an Internet-Draft, not a finalized standard**: Defined in IETF AIPREF Internet-Draft [\`${d.id}\`](${d.url}) (First published ${d.first_published_date ?? "2026-10-30"}, updated to revision 01 on ${d.published_date} with unchanged rules; **expires ${d.expires_date}**); work in progress that may change or be replaced.`,
    "",
    `Manually read on ${lastVerified}; checked automatically every day thereafter with alerts when official wording changes`,
    "",
    "| Vendor | Recognized Now? | Effective Date | Precedence vs. Vendor Token | Side Effects | Source Quotes |",
    "| --- | --- | --- | --- | --- | --- |",
  ];
  for (const v of trainingSignal.vendors) {
    const anchor = `shared-signal-${botAnchor(v.id)}`;
    lines.push(
      `| ${escapeMdCell(v.vendor)} | ${escapeMdCell(v.recognizes_now_en)} | ${escapeMdCell(v.effective_date_en)} | ${escapeMdCell(v.precedence_short_en)} | ${escapeMdCell(v.side_effects_en)} | [Quotes](./QUOTES.md#${anchor}) |`
    );
  }

  lines.push("");
  lines.push("### Vendor Details");
  lines.push("");
  for (const v of trainingSignal.vendors) {
    const anchor = `shared-signal-${botAnchor(v.id)}`;
    lines.push(`- **${v.vendor}**: ${v.details_en} ([Quotes](./QUOTES.md#${anchor}))`);
  }

  lines.push("");
  lines.push(
    "> **Microsoft Bing migration note (two official pages disagree)**:"
  );
  lines.push(
    "> - Announcement ([Bing Blog](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/), automatically verified) says any new preference drops legacy tags site-wide: *\"If we detect new AI Training or AI Grounding preferences on a site, we will disregard any NoArchive and NoCache preferences that may remain on that site.\"* ([Quotes](./QUOTES.md#shared-signal-microsoft-bing))"
  );
  lines.push(
    "> - FAQ Q20 ([Bing FAQ](https://www.bing.com/webmasters/help/new-ai-preferences-2t1cc16d), manually verified in browser on 2026-12-24) scopes this to the matching use only: *\"For the corresponding training or grounding use covered by a new preference, Microsoft disregards NoArchive and NoCache and will go back to the original definitions of these terms in traditional search.\"* ([Quotes](./QUOTES.md#bing-faq-q20))"
  );
  lines.push(
    "> - **Takeaway**: The two official pages do not match. **The safest approach is to set both training and grounding together. If you only set training and do not record a temporary preference in Bing Webmaster Tools, grounding defaults to `Allow` after 2027-03-01 at the latest.**"
  );

  if (Array.isArray(trainingSignal.microsoft_legacy_timeline) && trainingSignal.microsoft_legacy_timeline.length > 0) {
    lines.push("");
    lines.push("### Microsoft Legacy Tags (`NoArchive` / `NoCache`) Retirement Timeline");
    lines.push("");
    lines.push("| Date | Milestone | Source & Quote |");
    lines.push("| --- | --- | --- |");
    for (const step of trainingSignal.microsoft_legacy_timeline) {
      const faqLink = step.faq_anchor ? ` · [FAQ Q18](./QUOTES.md#${botAnchor(step.faq_anchor)})` : "";
      lines.push(
        `| ${escapeMdCell(step.date)} | ${escapeMdCell(step.event_en)} | [official post](${step.source_url}) · [quote](./QUOTES.md#${botAnchor(step.id)})${faqLink} |`
      );
    }
  }
  return lines;
}

function buildRecentChangesBullets({ events, verifiedNotes, lang }) {
  const updateEvents = events.filter((e) => e.event_type === "update");
  const merged = [];

  for (const note of verifiedNotes) {
    merged.push({
      sortDate: note.date.length === 7 ? `${note.date}-01` : note.date,
      sortKey: `0:${note.id}`,
      text:
        lang === "zh"
          ? `- **${note.date}** · ${note.vendor}：${note.title_zh ?? note.title}（[来源](${note.source_url}) · [引文](./QUOTES.md#${botAnchor(note.id)})）`
          : `- **${note.date}** · ${note.vendor}: ${note.title} ([source](${note.source_url}) · [quote](./QUOTES.md#${botAnchor(note.id)}))`,
    });
  }

  for (const ev of updateEvents.slice(0, 8)) {
    const srcText =
      ev.date_source === "source_first_seen"
        ? lang === "zh"
          ? "来源仓库首次记录"
          : "source_first_seen"
        : ev.date_source === "wayback_first_seen"
          ? lang === "zh"
            ? "档案馆首次见到"
            : "wayback_first_seen"
          : lang === "zh"
            ? "官方实时"
            : "official_live";
    merged.push({
      sortDate: ev.date,
      sortKey: `1:${ev.timestamp ?? ev.id}`,
      text:
        lang === "zh"
          ? `- **${ev.date}** (${srcText}) · ${ev.feed_label}：${formatNumber(ev.ip_count)} 个 IPv4（${formatDelta(ev.ip_delta)}，前缀 +${ev.added_count} / -${ev.removed_count}）`
          : `- **${ev.date}** (${srcText}) · ${ev.feed_label}: ${formatNumber(ev.ip_count)} IPv4 (${formatDelta(ev.ip_delta)}, prefixes +${ev.added_count} / -${ev.removed_count})`,
    });
  }

  merged.sort((a, b) => {
    if (a.sortDate !== b.sortDate) return a.sortDate > b.sortDate ? -1 : 1;
    if (a.sortKey.startsWith("0:") && b.sortKey.startsWith("0:")) {
      return a.sortKey < b.sortKey ? -1 : a.sortKey > b.sortKey ? 1 : 0;
    }
    return a.sortKey > b.sortKey ? -1 : a.sortKey < b.sortKey ? 1 : 0;
  });
  return merged.slice(0, 12).map((x) => x.text).join("\n");
}

function getFactNumbers(feeds, openaiMeta) {
  const byId = Object.fromEntries(feeds.map((f) => [f.id, f.snapshot]));
  const googleAgentIps = byId["google-user-triggered-agents"]?.ip_count ?? 70016;
  const googleCommonIps = byId["google-common-crawlers"]?.ip_count ?? 5088;
  const anthropicPrefixes = byId["anthropic-claude"]?.prefix_count ?? 15;
  const anthropicIps = byId["anthropic-claude"]?.ip_count ?? 1069;
  const chatgptUserHas9129 = Boolean(byId["openai-chatgpt-user"]?.prefixes?.includes("9.129.0.0/16"));
  const jumps = openaiMeta?.major_jumps ?? [];
  return { googleAgentIps, googleCommonIps, anthropicPrefixes, anthropicIps, chatgptUserHas9129, jumps };
}

/**
 * Render English README.md.
 */
export function renderReadmeEn({ bots, feeds, events, verifiedNotes, openaiMeta, trainingSignal = null }) {
  const { googleAgentIps, googleCommonIps } = getFactNumbers(feeds, openaiMeta);
  const signalSection = renderSharedTrainingSignalSection(trainingSignal, "en");

  return [
    "# AI Crawler Changelog",
    "",
    "What changed in AI crawlers, checked every day against each vendor's own pages.",
    "",
    `[中文说明](./README.zh-CN.md) · [QUOTES](./QUOTES.md) · [CHANGELOG](./CHANGELOG.md) · [changes.json](./changes.json) · [feed.xml](${RAW_FEED_URL})`,
    "",
    "## Three Facts Worth Knowing",
    "",
    `1. **Google, Microsoft, OpenAI, and Anthropic all announced support for the same \`robots.txt\` line (\`User-agent: __usage_ai-training\`)**, yet each differs on start date, conflict precedence, and side effects (see the table below).`,
    `2. **OpenAI added 32,768 IPv4 addresses twice in 2026**, on June 16 (9.129.0.0/17) and October 20 (widened to 9.129.0.0/16). That block is in the ChatGPT-User list, the one used when ChatGPT opens a page for someone.`,
    `3. **\`Google-Agent\` holds ${formatNumber(googleAgentIps)} IPv4 addresses while Google's common crawlers hold ${formatNumber(googleCommonIps)}.** Verified directly against [user-triggered-agents.json](https://developers.google.com/static/crawling/ipranges/user-triggered-agents.json) and [common-crawlers.json](https://developers.google.com/static/crawling/ipranges/common-crawlers.json).`,
    "",
    ...(signalSection.length > 0 ? [...signalSection, ""] : []),
    "## OpenAI Combined IPv4 Addresses (Since 2025-02-25)",
    "",
    "![OpenAI Combined Crawler IPv4 Addresses](assets/openai-combined-ipv4.svg)",
    "",
    "Combined across `gptbot.json`, `searchbot.json`, and `chatgpt-user.json` (IPv4 only, not `ChatGPT-User` alone). Dates come from [lord-alfred/ipranges](https://github.com/lord-alfred/ipranges) (`CC0-1.0`, `source_first_seen`), not OpenAI publish timestamps. Plotted from `2025-02-25` onward because earlier records may have tracked fewer lists.",
    "",
    "## Recent Changes",
    "",
    buildRecentChangesBullets({ events, verifiedNotes, lang: "en" }),
    "",
    "## Crawlers",
    "",
    "Click any `robots.txt` label to read the full verbatim quote, wildcard exceptions, and official source link in [QUOTES.md](./QUOTES.md).",
    "",
    renderFiveColumnBotTable(bots, "en"),
    "",
    "## Mirrored IP Feeds",
    "",
    renderFeedCoverageTable(feeds, "en"),
    "",
    "## How to Use",
    "",
    `- **Read mirrored JSON directly:** \`data/ip/<feed-id>.json\` (normalized, deduplicated, sorted prefixes) and [changes.json](./changes.json).`,
    `- **Subscribe to changes:** [feed.xml](${RAW_FEED_URL}) (Atom 1.0) and [CHANGELOG.md](./CHANGELOG.md).`,
    `- **Check your site's \`robots.txt\` in GitHub Actions** (runs on your runner and sends nothing anywhere):`,
    "",
    "```yaml",
    "name: Check AI crawler access",
    "on: [workflow_dispatch]",
    "jobs:",
    "  check:",
    "    runs-on: ubuntu-latest",
    "    steps:",
    "      - uses: A7s-AI/ai-crawler-changelog@v1",
    "        with:",
    '          url: "https://example.com"',
    '          fail_on_blocked_search: "false"',
    "```",
    "",
    "Verify whether a visitor IP belongs to `GPTBot` using the mirrored prefix list:",
    "",
    buildVerifySnippet("en"),
    "",
    "## License",
    "",
    "MIT License — see [LICENSE](./LICENSE).",
    "",
    "Maintained by [A7s](https://a7s.ai), which uses this data to separate AI crawlers from human visitors.",
    "",
  ].join("\n");
}

/**
 * Render Chinese README.zh-CN.md.
 */
export function renderReadmeZh({ bots, feeds, events, verifiedNotes, openaiMeta, trainingSignal = null }) {
  const { googleAgentIps, googleCommonIps } = getFactNumbers(feeds, openaiMeta);
  const signalSection = renderSharedTrainingSignalSection(trainingSignal, "zh");

  return [
    "# AI Crawler Changelog",
    "",
    "每天核对各家官方页面，记录 AI 爬虫到底改了什么。",
    "",
    `[English](./README.md) · [QUOTES](./QUOTES.md) · [CHANGELOG](./CHANGELOG.md) · [changes.json](./changes.json) · [feed.xml](${RAW_FEED_URL})`,
    "",
    "## 三条值得知道的事实",
    "",
    `1. **Google、Microsoft、OpenAI、Anthropic 四家都宣布支持 \`robots.txt\` 里同一行写法（\`User-agent: __usage_ai-training\`）**，但开始时间、冲突优先级与附带影响各不相同（详见下方对照表）。`,
    `2. **OpenAI 在 2026 年两次各新增 32,768 个 IPv4 地址**：分别是 6 月 16 日（9.129.0.0/17）和 10 月 20 日（扩至 9.129.0.0/16）。这段地址就在 ChatGPT-User 名单里，也就是 ChatGPT 替用户打开网页时用的那份。`,
    `3. **\`Google-Agent\` 拥有 ${formatNumber(googleAgentIps)} 个 IPv4 地址，而 Google 常规爬虫只有 ${formatNumber(googleCommonIps)} 个。** 数据直接核验自 [user-triggered-agents.json](https://developers.google.com/static/crawling/ipranges/user-triggered-agents.json) 与 [common-crawlers.json](https://developers.google.com/static/crawling/ipranges/common-crawlers.json)。`,
    "",
    ...(signalSection.length > 0 ? [...signalSection, ""] : []),
    "## OpenAI 三个爬虫合计 IPv4 地址数（2025-02-25 起）",
    "",
    "![OpenAI 三个爬虫合计 IPv4 地址数](assets/openai-combined-ipv4.svg)",
    "",
    "曲线为 `gptbot.json`、`searchbot.json`、`chatgpt-user.json` 三份名单的 **IPv4 合计**（不是 `ChatGPT-User` 单独数据）。日期取自 [lord-alfred/ipranges](https://github.com/lord-alfred/ipranges)（`CC0-1.0`，`source_first_seen`）。因 2025 年前来源可能只跟踪了部分名单，统一从 `2025-02-25` 起画。",
    "",
    "## 最近的变化",
    "",
    buildRecentChangesBullets({ events, verifiedNotes, lang: "zh" }),
    "",
    "## 爬虫总表",
    "",
    "点击 `守不守 robots.txt` 列即可跳转到 [QUOTES.md](./QUOTES.md) 查看官方完整引文、通配符 `*` 例外说明与来源链接。",
    "",
    renderFiveColumnBotTable(bots, "zh"),
    "",
    "## 已镜像官方 IP 名单",
    "",
    renderFeedCoverageTable(feeds, "zh"),
    "",
    "## 怎么用",
    "",
    `- **直接读取 JSON**：\`data/ip/<feed-id>.json\`（规范化、去重、排序后的前缀列表）及汇总 [changes.json](./changes.json)。`,
    `- **订阅变化**：[feed.xml](${RAW_FEED_URL})（Atom 1.0）与 [CHANGELOG.md](./CHANGELOG.md)。`,
    `- **在 GitHub Actions 里检查站点 \`robots.txt\`**（完全在你的 runner 上运行，不向任何地方发送数据）：`,
    "",
    "```yaml",
    "name: Check AI crawler access",
    "on: [workflow_dispatch]",
    "jobs:",
    "  check:",
    "    runs-on: ubuntu-latest",
    "    steps:",
    "      - uses: A7s-AI/ai-crawler-changelog@v1",
    "        with:",
    '          url: "https://example.com"',
    '          fail_on_blocked_search: "false"',
    "```",
    "",
    "用本仓镜像的官方前缀列表核验来访 IP 是否属于 `GPTBot`：",
    "",
    buildVerifySnippet("zh"),
    "",
    "## 协议",
    "",
    "MIT License — 详见 [LICENSE](./LICENSE)。",
    "",
    "由 [A7s](https://a7s.ai) 维护，A7s 用这份数据区分 AI 爬虫和真人。",
    "",
  ].join("\n");
}
