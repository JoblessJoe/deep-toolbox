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

// src/owners/track-owners.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname as dirname2 } from "node:path";

// src/owners/package-of.ts
import { existsSync, readFileSync as readFileSync2 } from "node:fs";
import { dirname, join as join2 } from "node:path";
var isCore = (pkg) => pkg.startsWith("@deepseek-ai/");
var pkgCache = /* @__PURE__ */ new Map();
function nameAt(dir) {
  const pj = join2(dir, "package.json");
  if (!existsSync(pj)) return void 0;
  try {
    const name = JSON.parse(readFileSync2(pj, "utf8")).name;
    return typeof name === "string" && name ? name : void 0;
  } catch {
    return void 0;
  }
}
function packageOf(file) {
  let dir = dirname(file);
  const seen = [];
  for (let i = 0; i < 15; i++) {
    if (pkgCache.has(dir)) {
      const hit = pkgCache.get(dir);
      for (const d of seen) pkgCache.set(d, hit);
      return hit;
    }
    seen.push(dir);
    const name = nameAt(dir);
    if (name) {
      for (const d of seen) pkgCache.set(d, name);
      return name;
    }
    const up = dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  for (const d of seen) pkgCache.set(d, void 0);
  return void 0;
}

// src/owners/stack.ts
import { isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
var PLUMBING = /* @__PURE__ */ new Set(["@deepseek-ai/cordis", "@deepseek-ai/dsh-tools", "@deepseek-ai/dsh-scope"]);
function stackFiles(stack) {
  const files = [];
  for (const raw of stack.split("\n").slice(1)) {
    const m = raw.trim().match(/^at (?:.*?\()?(.+?):\d+:\d+\)?$/);
    if (!m) continue;
    let file = m[1];
    if (file.startsWith("file://")) {
      try {
        file = fileURLToPath(file);
      } catch {
        continue;
      }
    }
    if (isAbsolute(file)) files.push(file);
  }
  return files;
}
function callerPackage(stack) {
  for (const file of stackFiles(stack).slice(1)) {
    const pkg = packageOf(file);
    if (pkg && !PLUMBING.has(pkg)) return pkg;
  }
  return void 0;
}

// src/owners/track-owners.ts
var ORIGINAL = /* @__PURE__ */ Symbol.for("cordis.original");
function debouncedSave(owners, file) {
  let timer;
  return {
    save() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          mkdirSync(dirname2(file), { recursive: true });
          writeFileSync(file, JSON.stringify(owners, null, 1));
        } catch {
        }
      }, 500);
    },
    cancel: () => clearTimeout(timer)
  };
}
function trackOwners(ctx, file = ownersFile()) {
  const svc = ctx.get?.("tools", false);
  const target = svc?.[ORIGINAL] ?? svc;
  if (!target || typeof target.register !== "function") return () => {
  };
  const original = target.register;
  const owners = readOwners(file);
  const writer = debouncedSave(owners, file);
  target.register = function register(definition, ...rest) {
    const name = definition?.name;
    if (typeof name === "string" && !name.startsWith("mcp__")) {
      const pkg = callerPackage(new Error().stack ?? "");
      if (pkg && isCore(pkg)) {
        if (name in owners) {
          delete owners[name];
          writer.save();
        }
      } else if (pkg && owners[name] !== pkg) {
        owners[name] = pkg;
        writer.save();
      }
    }
    return Reflect.apply(original, this, [definition, ...rest]);
  };
  return () => {
    writer.cancel();
    if (target.register !== original) target.register = original;
  };
}

// src/stats/facts-cache.ts
import { readFileSync as readFileSync3 } from "node:fs";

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
    const facts = parseSession(decodeZstdFrames(readFileSync3(file.path)));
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
import { join as join3 } from "node:path";
import { homedir as homedir2 } from "node:os";
var LOG_NAMES = ["session.v4.jsonl.zstd", "session.v3.jsonl.zstd"];
var sessionsRoot = () => process.env.DSH_SESSIONS ?? join3(process.env.DSH_HOME ?? join3(homedir2(), ".dsh"), "sessions");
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
      ids = readdirSync(join3(root, dir));
    } catch {
      continue;
    }
    for (const id of ids) {
      for (const name of LOG_NAMES) {
        const path = join3(root, dir, id, name);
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
function collect(days = 30, root = sessionsRoot(), now = Date.now(), owners = readOwners()) {
  const since = now - days * DAY;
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
    days,
    generatedAt: now,
    sessions,
    rows: out,
    current: summarizeCurrent(out),
    startup: { total: parts.reduce((n, p) => n + p.tokens, 0), parts }
  };
}

// src/host/report-tool.ts
var reportTool = {
  name: "toolbox_report",
  description: "Tool usage report from this dsh install's session logs: calls, errors, and the tokens each tool definition and startup-context part adds to every request. Use when the user asks about tool/context cost, or to suggest disabling unused tool sources (then ask the user before using plugin_manager).",
  parameters: {
    type: "object",
    properties: { days: { type: "number", description: "Look-back window in days (1-365, default 30)." } }
  },
  output: {
    schema: { type: "object", properties: { report: { type: "string" } }, required: ["report"] },
    render: (_args, value) => [{ type: "text", text: value?.report ?? "" }]
  },
  execute: async (args) => ({ report: agentSummary(collect(clampDays(args?.days ?? 30))) })
};
function registerReportTool(ctx) {
  const add = (agent) => ctx.effect(() => agent.ctx.tools.register(reportTool), "deep-toolbox.tool.toolbox_report");
  ctx.on("agent/created", ({ agent }) => add(agent));
  try {
    for (const agent of ctx.agents.roots?.() ?? []) add(agent);
  } catch {
  }
}

// src/host/stats-route.ts
var json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
async function handleStats(request) {
  try {
    return json({ ok: true, ...collect(clampDays(new URL(request.url, "http://x").searchParams.get("days") ?? 30)) });
  } catch (error) {
    return json({ ok: false, error: error instanceof Error ? error.message : String(error) }, 500);
  }
}
function registerStatsRoute(ctx) {
  ctx.inject(["connection"], (ctx2) => {
    ctx2.effect(() => ctx2.connection.fetch.register({
      path: "/api/deep-toolbox/stats",
      methods: ["GET"],
      requestBody: "buffered",
      // required by dsh's route registry; GET has no body anyway
      fetch: handleStats
    }), "deep-toolbox.route/stats");
  });
}

// node_modules/dsh-update-kit/src/host/index.js
import { randomUUID } from "node:crypto";

// node_modules/dsh-update-kit/src/host/mode.js
import { readFileSync as readFileSync4 } from "node:fs";
var readCgroup = () => {
  try {
    return readFileSync4("/proc/self/cgroup", "utf8");
  } catch {
    return "";
  }
};
function detectRestartMode({
  platform = process.platform,
  env = process.env,
  argv = process.argv,
  versions = process.versions,
  cgroup = platform === "linux" ? readCgroup() : "",
  execve = typeof process.execve === "function"
} = {}) {
  if (versions.electron) return { mode: null, reason: "desktop app" };
  const randomPort = argv.some((a, i) => a === "--port=0" || a === "--port" && argv[i + 1] === "0");
  if (randomPort) return { mode: null, reason: "random port" };
  const unit = platform === "linux" && env.INVOCATION_ID ? /([^/\s]+\.service)\s*$/m.exec(cgroup)?.[1] : void 0;
  if (unit) return { mode: "systemd", unit, user: /user@|\/user\.slice\//.test(cgroup) };
  if (execve && platform !== "win32") return { mode: "in-place" };
  return { mode: null, reason: "no restart method on this platform" };
}

// node_modules/dsh-update-kit/src/host/perform.js
import { execFile } from "node:child_process";
var DELAY_MS = 300;
function performRestart(how, { run = execFile, execve = (...a) => process.execve(...a), later = setTimeout } = {}) {
  if (how.mode === "systemd") {
    const scope = how.user ? ["--user"] : [];
    const args = [...scope, "--on-active=1", "--timer-property=AccuracySec=100ms", "systemctl", ...scope, "restart", how.unit];
    return new Promise((resolve) => run(
      "systemd-run",
      args,
      { timeout: 1e4 },
      (err, _out, stderr) => resolve(err ? { ok: false, error: (stderr || err.message).trim() } : { ok: true })
    ));
  }
  if (how.mode === "in-place") {
    later(() => execve(process.execPath, [process.execPath, ...process.execArgv, ...process.argv.slice(1)], process.env), DELAY_MS);
    return Promise.resolve({ ok: true });
  }
  return Promise.resolve({ ok: false, error: "restart is not supported here" });
}

// node_modules/dsh-update-kit/src/host/index.js
var RESTART_PATH = "/api/dsh-update-kit/restart";
var OWNER = /* @__PURE__ */ Symbol.for("dsh-update-kit.host");
var BOOT = randomUUID();
var json2 = (status, body) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
async function handleRestart(request, { detect = detectRestartMode, perform = performRestart } = {}) {
  const how = detect();
  if (request.method === "GET") return json2(200, { supported: how.mode !== null, mode: how.mode, boot: BOOT });
  if (how.mode === null) return json2(409, { ok: false, error: `restart is not supported (${how.reason})` });
  const result = await perform(how);
  return result.ok ? json2(202, { ok: true, boot: BOOT }) : json2(500, result);
}
function registerUpdateHost(ctx) {
  if (globalThis[OWNER]) return () => {
  };
  globalThis[OWNER] = true;
  ctx.inject(["connection"], (c) => c.effect(() => c.connection.fetch.register({
    path: RESTART_PATH,
    methods: ["GET", "POST"],
    requestBody: "buffered",
    fetch: handleRestart
  }), "dsh-update-kit: restart route"));
  return () => {
    delete globalThis[OWNER];
  };
}

// src/index.ts
var inject = ["agents"];
function apply(ctx) {
  ctx.effect(() => registerUpdateHost(ctx), "deep-toolbox: update restart route");
  ctx.effect(() => trackOwners(ctx), "deep-toolbox.owners");
  registerStatsRoute(ctx);
  registerReportTool(ctx);
}
export {
  apply,
  inject
};
