#!/usr/bin/env node

// src/stats/groups.ts
var groupOf = (name, owners = {}) => name.startsWith("mcp__") ? `mcp:${name.split("__")[1]}` : owners[name] ? `plugin:${owners[name]}` : "built-in";
var sourceLabel = (group) => group === "built-in" ? "Built-in tools" : group.startsWith("mcp:") ? `MCP: ${group.slice(4)}` : `Plugin: ${group.slice(7)}`;

// src/stats/agent-summary.ts
var k = (n) => n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : String(n);
function sourceTotals(r) {
  const groups = /* @__PURE__ */ new Map();
  for (const row of r.rows.filter((x) => x.offeredRequests > 0)) {
    const g = groups.get(row.group) ?? { calls: 0, cost: 0, tools: 0, current: false };
    g.calls += row.calls;
    g.cost += row.cost;
    g.tools++;
    g.current ||= row.current;
    groups.set(row.group, g);
  }
  return groups;
}
function sourceLines(r) {
  const lines = ["\nTool sources (tok each adds to every request it is loaded in, calls in range):"];
  for (const [name, g] of [...sourceTotals(r)].sort((a, b) => b[1].cost - a[1].cost)) {
    lines.push(`- ${sourceLabel(name)}: ${g.tools} tools, ${k(g.cost)} tok/request, ${g.calls} calls${g.calls === 0 ? " \u2190 never used" : ""}${g.current ? "" : " (not in the latest request: removed, or another profile)"}`);
  }
  return lines;
}
function problemLines(r, top) {
  const lines = [];
  const unused = r.rows.filter((x) => x.current && x.calls === 0).sort((a, b) => b.cost - a.cost);
  if (unused.length) lines.push(`
Never called (${unused.length}, ${k(r.current.unusedCost)} tok per request), biggest: ${unused.slice(0, top).map((x) => `${x.name} ${k(x.cost)}`).join(", ")}`);
  const failing = r.rows.filter((x) => x.calls >= 3 && x.errors / x.calls >= 0.2);
  if (failing.length) lines.push(`
Often failing: ${failing.map((x) => `${x.name} ${x.errors}/${x.calls}, ${k(x.cost)} tok/request (${x.recentErrors[0]?.text.slice(0, 90) ?? ""})`).join("; ")}`);
  return lines;
}
function agentSummary(r, top = 8) {
  const lines = [`Last ${r.days} days, ${r.sessions} sessions. Every request carries ${r.current.tools} tool definitions = ${k(r.current.cost)} tok.`];
  if (r.startup.total) {
    lines.push(`
Startup context of a new chat \u2248 ${k(r.startup.total)} tok:`);
    for (const p of r.startup.parts.slice(0, top)) lines.push(`- ${p.label}: ${k(p.tokens)}`);
  }
  lines.push(...sourceLines(r), ...problemLines(r, top));
  lines.push("\nTo turn a source off: plugin_manager list_plugins \u2192 set_plugin enabled=false. Ask the user first; it changes every session.");
  return lines.join("\n");
}

// src/owners/file.ts
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
var ownersFile = () => join(process.env.DSH_HOME ?? join(homedir(), ".dsh"), "deep-toolbox", "owners.json");
function readOwners(file = ownersFile()) {
  try {
    return JSON.parse(readFileSync(file, "utf8")) ?? {};
  } catch {
    return {};
  }
}

// src/stats/facts-cache.ts
import { readFileSync as readFileSync2 } from "node:fs";

// src/stats/units.ts
var DAY = 864e5;
var tokens = (value) => Math.round((typeof value === "string" ? value : JSON.stringify(value ?? "")).length / 4);
var clampDays = (raw) => {
  const n = Number(raw);
  return Number.isFinite(n) ? Math.min(365, Math.max(1, Math.round(n))) : 30;
};

// src/stats/startup-parts.ts
var text = (content) => typeof content === "string" ? content : Array.isArray(content) ? content.map((c) => typeof c?.text === "string" ? c.text : "").join("") : "";
function instructionParts(body) {
  const parts = [];
  let file = "", buf = "";
  const flush = () => {
    if (buf.trim()) parts.push(file ? { kind: "instructions", label: file, tokens: tokens(buf) } : { kind: "context", label: "Other", tokens: tokens(buf) });
  };
  for (const line of body.split("\n")) {
    const from = line.match(/^Instructions from: (.+)$/);
    if (from) {
      flush();
      file = from[1].trim();
      buf = "";
    }
    buf += line + "\n";
  }
  flush();
  return parts;
}
var SOURCE_LABEL = {
  "system-prompt": ["system", "System prompt"],
  "skill-catalog": ["skills", "Skill list"],
  "runtime-context": ["context", "Other"],
  "working-directory": ["context", "Other"],
  "time-context": ["context", "Other"]
};
var labelFor = (sourceKind) => SOURCE_LABEL[sourceKind] ?? ["context", sourceKind || "Other"];
function regroupTools(startup, owners) {
  const groups = /* @__PURE__ */ new Map();
  for (const t of startup.tools) {
    const g = groupOf(t.name, owners);
    groups.set(g, (groups.get(g) ?? 0) + t.tokens);
  }
  return [...startup.parts, ...[...groups].map(([g, tok]) => ({ kind: "tools", label: sourceLabel(g), tokens: tok }))];
}
function mergeParts(raw) {
  const byLabel = /* @__PURE__ */ new Map();
  for (const p of raw) {
    const hit = byLabel.get(p.label);
    if (hit) hit.tokens += p.tokens;
    else byLabel.set(p.label, { ...p });
  }
  const total = [...byLabel.values()].reduce((n, p) => n + p.tokens, 0);
  const keep = [];
  let other = 0;
  for (const p of byLabel.values()) {
    if (p.label === "Other" || p.tokens < total * 0.01) other += p.tokens;
    else keep.push(p);
  }
  keep.sort((a, b) => b.tokens - a.tokens);
  if (other > 0) keep.push({ kind: "context", label: "Other", tokens: other });
  return keep;
}

// src/stats/parse-session.ts
function onMessage(s, e) {
  if (!s.early) return;
  const m = e.data?.message ?? e.data;
  const kind = m?.source?.kind ?? "";
  if (kind === "user") return;
  if (kind === "agent-instructions") {
    s.early.push(...instructionParts(text(m.content)));
    return;
  }
  const [k2, label] = labelFor(kind);
  const tok = tokens(text(m?.content));
  if (tok > 0) s.early.push({ kind: k2, label, tokens: tok });
}
function onRequestHeader(s, e, time) {
  const { facts } = s;
  const defs = e.data?.header?.tools ?? [];
  const names = defs.map((d) => d.name);
  const day = Math.floor(time / DAY);
  for (const def of defs) {
    const cost = tokens(def);
    let use = facts.offered.get(def.name);
    if (!use) facts.offered.set(def.name, use = /* @__PURE__ */ new Map());
    const d = use.get(day) ?? { req: 0, sent: 0, cost: 0, at: 0 };
    d.req++;
    d.sent += cost;
    if (time >= d.at) {
      d.cost = cost;
      d.at = time;
    }
    use.set(day, d);
  }
  if (!facts.latest || time >= facts.latest.time) facts.latest = { time, names };
  if (s.early) {
    if (facts.depth === 0) facts.startup = { time, parts: s.early, tools: defs.map((d) => ({ name: d.name, tokens: tokens(d) })) };
    s.early = null;
  }
}
function onToolCall(s, e, time) {
  s.pending.set(e.data?.callId, s.facts.calls.length);
  s.facts.calls.push({ name: e.data?.name ?? "?", time, ms: null, resultTok: null, error: null });
}
function onToolResult(s, e, time) {
  const m = e.data?.message;
  const i = s.pending.get(m?.toolCallId);
  if (i === void 0) return;
  s.pending.delete(m.toolCallId);
  const call = s.facts.calls[i];
  call.ms = time - call.time;
  call.resultTok = tokens(m.content);
  if (m.isError) call.error = text(m.content).replace(/\s+/g, " ").trim().slice(0, 300) || "error";
}
function parseSession(raw) {
  const s = {
    facts: { depth: 0, calls: [], offered: /* @__PURE__ */ new Map(), latest: null, startup: null },
    pending: /* @__PURE__ */ new Map(),
    lastTime: 0,
    early: []
  };
  for (const line of raw.split("\n")) {
    if (!line) continue;
    let e;
    try {
      e = JSON.parse(line);
    } catch {
      continue;
    }
    const time = typeof e.time === "number" ? s.lastTime = e.time : s.lastTime;
    switch (e.type) {
      case "session":
        s.facts.depth = e.delegationDepth ?? 0;
        break;
      case "system/message":
      case "user/message":
        onMessage(s, e);
        break;
      case "request/header":
        onRequestHeader(s, e, time);
        break;
      case "tool/call":
        onToolCall(s, e, time);
        break;
      case "tool/result":
        onToolResult(s, e, time);
        break;
    }
  }
  return s.facts;
}

// src/stats/zstd.ts
import { zstdDecompressSync } from "node:zlib";
var ZSTD_MAGIC = 4247762216;
function decodeZstdFrames(buf) {
  const out = [];
  let off = 0;
  while (off + 5 <= buf.length && buf.readUInt32LE(off) === ZSTD_MAGIC) {
    const start = off;
    const fhd = buf.readUInt8(off + 4);
    const fcsFlag = fhd >>> 6, single = (fhd & 32) !== 0, checksum = (fhd & 4) !== 0, dictFlag = fhd & 3;
    off += 5 + (single ? 0 : 1) + (dictFlag === 3 ? 4 : dictFlag) + (fcsFlag === 0 ? single ? 1 : 0 : 1 << fcsFlag);
    for (; ; ) {
      if (off + 3 > buf.length) return Buffer.concat(out).toString("utf8");
      const header = buf.readUIntLE(off, 3);
      off += 3 + ((header >>> 1 & 3) === 1 ? 1 : header >>> 3);
      if (header & 1) break;
    }
    if (checksum) off += 4;
    if (off > buf.length) break;
    out.push(zstdDecompressSync(buf.subarray(start, off)));
  }
  return Buffer.concat(out).toString("utf8");
}

// src/stats/facts-cache.ts
var cache = /* @__PURE__ */ new Map();
function factsFor(file) {
  const key = `${file.mtimeMs}:${file.size}`;
  const hit = cache.get(file.path);
  if (hit?.key === key) return hit.facts;
  try {
    const facts = parseSession(decodeZstdFrames(readFileSync2(file.path)));
    cache.set(file.path, { key, facts });
    return facts;
  } catch {
    return null;
  }
}
function pruneCache(seen) {
  for (const path of cache.keys()) if (!seen.has(path)) cache.delete(path);
}

// src/stats/rows.ts
function newRow(name, owners) {
  return {
    name,
    group: groupOf(name, owners),
    calls: 0,
    subCalls: 0,
    errors: 0,
    avgMs: null,
    avgResultTok: null,
    cost: 0,
    offeredIn: 0,
    offeredRequests: 0,
    sentTok: 0,
    lastUsed: 0,
    current: false,
    recentErrors: [],
    msSum: 0,
    msN: 0,
    resSum: 0,
    resN: 0,
    costAt: 0
  };
}
var offeredInRange = (byDay, sinceDay) => [...byDay.keys()].some((day) => day >= sinceDay);
function addOffered(r, byDay, sinceDay) {
  for (const [day, d] of byDay) {
    if (day < sinceDay) continue;
    r.offeredRequests += d.req;
    r.sentTok += d.sent;
    if (d.at >= r.costAt) {
      r.cost = d.cost;
      r.costAt = d.at;
    }
  }
  r.offeredIn++;
}
function addCall(r, c, isSubagent) {
  r.calls++;
  if (isSubagent) r.subCalls++;
  r.lastUsed = Math.max(r.lastUsed, c.time);
  if (c.ms !== null) {
    r.msSum += c.ms;
    r.msN++;
  }
  if (c.resultTok !== null) {
    r.resSum += c.resultTok;
    r.resN++;
  }
  if (c.error !== null) {
    r.errors++;
    r.recentErrors.push({ time: c.time, text: c.error });
  }
}
function finishRows(rows, currentNames) {
  const out = [...rows].map(({ msSum, msN, resSum, resN, costAt, ...r }) => ({
    ...r,
    avgMs: msN ? Math.round(msSum / msN) : null,
    avgResultTok: resN ? Math.round(resSum / resN) : null,
    current: currentNames.has(r.name),
    recentErrors: r.recentErrors.sort((a, b) => b.time - a.time).slice(0, 20)
  }));
  return out.sort((a, b) => b.calls - a.calls || b.cost - a.cost || a.name.localeCompare(b.name));
}

// src/stats/session-files.ts
import { readdirSync, statSync } from "node:fs";
import { join as join2 } from "node:path";
import { homedir as homedir2 } from "node:os";
var LOG_NAMES = ["session.v4.jsonl.zstd", "session.v3.jsonl.zstd"];
var sessionsRoot = () => process.env.DSH_SESSIONS ?? join2(process.env.DSH_HOME ?? join2(homedir2(), ".dsh"), "sessions");
function* sessionFiles(root) {
  let dirs = [];
  try {
    dirs = readdirSync(root);
  } catch {
    return;
  }
  for (const dir of dirs) {
    let ids = [];
    try {
      ids = readdirSync(join2(root, dir));
    } catch {
      continue;
    }
    for (const id of ids) {
      for (const name of LOG_NAMES) {
        const path = join2(root, dir, id, name);
        try {
          const st = statSync(path);
          yield { path, mtimeMs: st.mtimeMs, size: st.size };
          break;
        } catch {
        }
      }
    }
  }
}

// src/stats/collect.ts
function summarizeCurrent(rows) {
  const cur = rows.filter((r) => r.current);
  const unused = cur.filter((r) => r.calls === 0);
  const sum = (rs) => rs.reduce((n, r) => n + r.cost, 0);
  return { tools: cur.length, cost: sum(cur), unused: unused.length, unusedCost: sum(unused) };
}
function collect(days2 = 30, root = sessionsRoot(), now = Date.now(), owners = readOwners()) {
  const since = now - days2 * DAY;
  const sinceDay = Math.floor(since / DAY);
  const rows = /* @__PURE__ */ new Map();
  const row = (name) => {
    let r = rows.get(name);
    if (!r) rows.set(name, r = newRow(name, owners));
    return r;
  };
  let sessions = 0;
  let latest = null;
  let startup = null;
  const seen = /* @__PURE__ */ new Set();
  for (const file of sessionFiles(root)) {
    seen.add(file.path);
    if (file.mtimeMs < since) continue;
    const facts = factsFor(file);
    if (!facts) continue;
    sessions++;
    for (const [name, byDay] of facts.offered) {
      if (offeredInRange(byDay, sinceDay)) addOffered(row(name), byDay, sinceDay);
    }
    if (facts.depth === 0 && facts.latest && (!latest || facts.latest.time > latest.time)) latest = facts.latest;
    if (facts.startup && (!startup || facts.startup.time > startup.time)) startup = facts.startup;
    for (const c of facts.calls) if (c.time >= since) addCall(row(c.name), c, facts.depth > 0);
  }
  pruneCache(seen);
  const out = finishRows(rows.values(), new Set(latest?.names ?? []));
  const parts = mergeParts(startup ? regroupTools(startup, owners) : []);
  return {
    days: days2,
    generatedAt: now,
    sessions,
    rows: out,
    current: summarizeCurrent(out),
    startup: { total: parts.reduce((n, p) => n + p.tokens, 0), parts }
  };
}

// src/cli/args.ts
function parseArgs(argv) {
  const args = [...argv];
  const take = (flag) => {
    const i = args.indexOf(flag);
    return i < 0 ? null : args.splice(i, 2)[1] ?? "";
  };
  const errorsFor2 = take("--errors");
  return {
    errorsFor: errorsFor2,
    asJson: args.includes("--json"),
    asAgent: args.includes("--agent"),
    days: clampDays(args.find((a) => /^\d+$/.test(a)) ?? 30)
  };
}

// src/cli/print-table.ts
var pad = (v, n) => String(v).padStart(n);
var ago = (ms) => ms ? `${Math.round((Date.now() - ms) / 864e5)}d` : "never";
var sumCalls = (rows) => rows.reduce((n, r) => n + r.calls, 0);
function groupRows(report2) {
  const groups = /* @__PURE__ */ new Map();
  for (const r of report2.rows.filter((r2) => r2.current || r2.calls > 0)) groups.set(r.group, [...groups.get(r.group) ?? [], r]);
  return groups;
}
function printRow(r) {
  console.log(`  ${r.name.padEnd(42)}${pad(r.calls, 7)}${pad(r.errors || "", 5)}${pad(r.avgMs === null ? "-" : (r.avgMs / 1e3).toFixed(1), 7)}${pad(r.cost, 6)}${pad(ago(r.lastUsed), 7)}${r.current ? "" : "  (removed)"}`);
}
function printTable(report2, days2) {
  console.log(`deep-toolbox \u2014 last ${days2} days, ${report2.sessions} sessions
`);
  console.log(`${"tool".padEnd(44)}${pad("calls", 7)}${pad("err", 5)}${pad("avg s", 7)}${pad("cost", 6)}${pad("last", 7)}`);
  for (const [group, rows] of [...groupRows(report2)].sort((a, b) => sumCalls(b[1]) - sumCalls(a[1]))) {
    console.log(`
${group} \u2014 ${sumCalls(rows)} calls, ${rows.reduce((n, r) => n + r.cost, 0).toLocaleString()} tok/prompt`);
    rows.forEach(printRow);
  }
  const c = report2.current;
  console.log(`
Now offered: ${c.tools} tools, ${c.cost.toLocaleString()} tok per prompt. Never used in ${days2} days: ${c.unused} tools, ${c.unusedCost.toLocaleString()} tok.`);
}
function printErrors(report2, tool) {
  const row = report2.rows.find((r) => r.name === tool);
  if (!row) console.log(`unknown tool: ${tool}`);
  else console.log(row.recentErrors.map((e) => `${new Date(e.time).toISOString().slice(0, 16)}  ${e.text}`).join("\n") || "no errors");
}

// src/cli.ts
var { days, errorsFor, asJson, asAgent } = parseArgs(process.argv.slice(2));
var report = collect(days);
if (errorsFor !== null) printErrors(report, errorsFor);
else if (asAgent) console.log(agentSummary(report));
else if (asJson) console.log(JSON.stringify(report, null, 1));
else printTable(report, days);
