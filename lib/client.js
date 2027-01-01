// deep-toolbox client bundle (esbuild CJS + __ModuleLoader__ banner). Do not edit.
window.__ModuleLoader__.load({id:"deep-toolbox",factory:Pt=>{
var module={exports:{}},exports=module.exports,require=Pt;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/client/components/ToolboxPage.tsx
var import_react3 = require("react");

// src/client/sources.ts
var verdictOf = (calls) => calls === 0 ? "never" : calls < 10 ? "rare" : "busy";
function sourcesOf(report, t) {
  var _a;
  const by = /* @__PURE__ */ new Map();
  for (const r of report.rows) by.set(r.group, [...(_a = by.get(r.group)) != null ? _a : [], r]);
  return [...by].map(([group, rows]) => {
    const cur = rows.filter((r) => r.current);
    const calls = cur.reduce((n, r) => n + r.calls, 0);
    return {
      group,
      rows,
      calls,
      kind: group === "built-in" ? "built-in" : group.startsWith("mcp:") ? "mcp" : "plugin",
      label: group === "built-in" ? t("group.builtin") : group.slice(group.indexOf(":") + 1),
      cost: cur.reduce((n, r) => n + r.cost, 0),
      tools: cur.length,
      verdict: verdictOf(calls)
    };
  }).filter((s) => s.tools > 0 || s.rows.some((r) => r.calls > 0)).sort((a, b) => b.cost - a.cost);
}

// src/client/format.ts
var fmt = (n) => n.toLocaleString();
var compact = (n) => new Intl.NumberFormat(void 0, { notation: "compact", maximumFractionDigits: 1 }).format(n);
var secs = (ms) => ms === null ? "\u2013" : ms < 1e3 ? `${ms} ms` : `${(ms / 1e3).toFixed(1)} s`;
var failsOften = (r) => r.calls >= 3 && r.errors / r.calls >= 0.2;
function shortName(r) {
  return r.group === "built-in" ? r.name : r.name.split("__").slice(2).join("__") || r.name;
}
function ago(ts, t) {
  if (!ts) return t("never");
  const days = Math.floor((Date.now() - ts) / 864e5);
  if (days < 7) return new Intl.RelativeTimeFormat(void 0, { numeric: "auto" }).format(-days, "day");
  return new Date(ts).toLocaleDateString(void 0, { day: "numeric", month: "short" });
}

// src/client/tips.ts
function tipsOf(report, sources, t) {
  var _a, _b;
  const tips = [];
  const fill = (k, v) => Object.entries(v).reduce((s, [a, b]) => s.replace(`{${a}}`, () => b), t(k));
  const days = String(report.days);
  for (const r of report.rows.filter((x) => x.current && failsOften(x)).sort((a, b) => b.errors - a.errors)) {
    tips.push({ level: "err", text: fill("tip.fails", { tool: r.name, n: String(r.errors), of: String(r.calls), why: (_b = (_a = r.recentErrors[0]) == null ? void 0 : _a.text.slice(0, 110)) != null ? _b : "" }) });
  }
  for (const s of sources.filter((x) => x.kind !== "built-in" && x.tools > 0 && x.verdict === "never")) {
    tips.push({ level: "warn", text: fill("tip.never", { src: s.label, tok: compact(s.cost), days }) });
  }
  for (const s of sources.filter((x) => x.kind !== "built-in" && x.tools > 0 && x.verdict === "rare" && x.cost >= 1e3)) {
    tips.push({ level: "warn", text: fill("tip.rare", { src: s.label, n: String(s.calls), tok: compact(s.cost), days }) });
  }
  const builtinUnused = report.rows.filter((r) => r.current && r.group === "built-in" && r.calls === 0);
  if (builtinUnused.length >= 5) {
    tips.push({ level: "warn", text: fill("tip.builtin", { n: String(builtinUnused.length), tok: compact(builtinUnused.reduce((n, r) => n + r.cost, 0)), days }) });
  }
  if (tips.length === 0) tips.push({ level: "ok", text: t("tip.ok") });
  return tips;
}

// src/client/use-report.ts
var import_react = require("react");
function useReport(days) {
  const [report, setReport] = (0, import_react.useState)(null);
  const [error, setError] = (0, import_react.useState)(false);
  const [loading, setLoading] = (0, import_react.useState)(false);
  const [tick, setTick] = (0, import_react.useState)(0);
  const reload = (0, import_react.useCallback)(() => setTick((n) => n + 1), []);
  (0, import_react.useEffect)(() => {
    const ac = new AbortController();
    setLoading(true);
    setError(false);
    fetch(`/api/deep-toolbox/stats?days=${days}`, { headers: { accept: "application/json" }, signal: ac.signal }).then((r) => r.json()).then((d) => {
      if (d == null ? void 0 : d.ok) setReport(d);
      else setError(true);
    }).catch(() => {
      if (!ac.signal.aborted) setError(true);
    }).finally(() => {
      if (!ac.signal.aborted) setLoading(false);
    });
    return () => ac.abort();
  }, [days, tick]);
  return { report, error, loading, reload };
}

// src/client/components/Startup.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var PART_COLORS = ["#4f8fd9", "#e07b39", "#3fa37a", "#a66bd6", "#d9a441", "#d1566f", "#2fb3b8", "#8a9a3b", "#7c6f64", "#5b6ee1"];
var partColor = (label, i) => label === "Other" ? "var(--dtbx-c3)" : PART_COLORS[i % PART_COLORS.length];
function Startup({ t, startup }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "dtbx-startup", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dtbx-startup-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "dtbx-h2", children: t("startup.title") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dtbx-muted", children: t("startup.total").replace("{tok}", fmt(startup.total)) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dtbx-stack", role: "img", "aria-label": t("startup.title"), children: startup.parts.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { title: `${p.label}: ${fmt(p.tokens)} tok`, style: { width: `${p.tokens / startup.total * 100}%`, background: partColor(p.label, i) } }, i)) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dtbx-legend", children: startup.parts.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dtbx-legend-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dtbx-dot", style: { background: partColor(p.label, i) } }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dtbx-legend-label", title: p.label, children: p.label }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dtbx-legend-num", children: [
        compact(p.tokens),
        " \xB7 ",
        Math.round(p.tokens / startup.total * 100),
        "%"
      ] })
    ] }, i)) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dtbx-note", children: t("startup.hint") })
  ] });
}

// src/client/components/SourcesPanel.tsx
var import_react2 = require("react");

// src/client/components/ToolRowView.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
function ToolRowView({ r, t, max, open, onToggle }) {
  const width = r.calls ? Math.max(3, Math.sqrt(r.calls / max) * 100) : 0;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("tr", { className: "dtbx-row", onClick: onToggle, "aria-expanded": open, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "dtbx-name", title: r.name, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dtbx-name-text", children: shortName(r) }),
        !r.current && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dtbx-badge", children: t("badge.removed") }),
        r.current && r.calls === 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dtbx-badge dtbx-badge-unused", children: t("badge.unused") }),
        failsOften(r) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dtbx-badge dtbx-badge-err", children: t("badge.errors") })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "dtbx-calls", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dtbx-track", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dtbx-fillbar", style: { width: `${width}%`, display: "block" } }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: fmt(r.calls) })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("td", { className: r.errors ? "dtbx-err-num" : "dtbx-dim", children: r.errors ? fmt(r.errors) : "\u2013" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("td", { className: "dtbx-hide-narrow dtbx-dim", children: secs(r.avgMs) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("td", { className: "dtbx-hide-narrow dtbx-dim", children: r.avgResultTok === null ? "\u2013" : `${compact(r.avgResultTok)} tok` }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("td", { children: [
        fmt(r.cost),
        " tok"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("td", { className: "dtbx-dim", children: ago(r.lastUsed, t) })
    ] }),
    open && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ErrorsRow, { r, t })
  ] });
}
function ErrorsRow({ r, t }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("td", { colSpan: 7, className: "dtbx-errors", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dtbx-errors-title", children: t("errors.title") }),
    r.recentErrors.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dtbx-muted", children: t("errors.none") }),
    r.recentErrors.slice(0, 8).map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dtbx-error", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("time", { children: new Date(e.time).toLocaleString(void 0, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: e.text })
    ] }, i))
  ] }) });
}

// src/client/components/SourceTable.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
function SourceTable({ rows, t, maxCalls, openTool, onToggleTool }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dtbx-table-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("table", { className: "dtbx-table", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("tr", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("th", { children: t("col.tool") }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("th", { children: t("col.calls") }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("th", { children: t("col.errors") }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("th", { className: "dtbx-hide-narrow", children: t("col.time") }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("th", { className: "dtbx-hide-narrow", children: t("col.result") }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("th", { children: t("col.cost") }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("th", { children: t("col.last") })
    ] }) }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("tbody", { children: [
      rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("td", { colSpan: 7, className: "dtbx-muted", children: t("empty") }) }),
      rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ToolRowView, { r, t, max: maxCalls, open: openTool === r.name, onToggle: () => onToggleTool(r.name) }, r.name))
    ] })
  ] }) });
}

// src/client/components/SourceSection.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
function SourceSection({ s, t, open, onToggle, showRemoved, maxCalls, openTool, onToggleTool }) {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "dtbx-source", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { type: "button", className: "dtbx-source-head", "aria-expanded": open, onClick: onToggle, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: open ? "dtbx-chev dtbx-chev-open" : "dtbx-chev", children: "\u203A" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "dtbx-group-name", children: s.label }),
      s.kind !== "built-in" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "dtbx-badge", children: s.kind === "mcp" ? "MCP" : t("badge.plugin") }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: `dtbx-badge dtbx-verdict-${s.verdict}`, children: t(`verdict.${s.verdict}`) }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "dtbx-group-meta", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t(s.tools === 1 ? "source.tool" : "source.tools").replace("{n}", fmt(s.tools)) }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t(s.calls === 1 ? "source.call" : "source.calls").replace("{n}", fmt(s.calls)) }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "dtbx-strong", children: t("source.cost").replace("{tok}", compact(s.cost)) })
      ] })
    ] }),
    open && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SourceTable, { rows: s.rows.filter((r) => showRemoved || r.current), t, maxCalls, openTool, onToggleTool })
  ] });
}

// src/client/components/SourcesPanel.tsx
var import_jsx_runtime5 = require("react/jsx-runtime");
function SourcesPanel({ t, sources, maxCalls }) {
  const [openSource, setOpenSource] = (0, import_react2.useState)(null);
  const [openTool, setOpenTool] = (0, import_react2.useState)(null);
  const [showRemoved, setShowRemoved] = (0, import_react2.useState)(false);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "dtbx-panel", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "dtbx-startup-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { className: "dtbx-h2", children: t("sources.title") }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "dtbx-check", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "checkbox", checked: showRemoved, onChange: (e) => setShowRemoved(e.target.checked) }),
        t("filter.removed")
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "dtbx-sources", children: sources.filter((s) => showRemoved || s.tools > 0).map((s) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
      SourceSection,
      {
        s,
        t,
        showRemoved,
        maxCalls,
        open: openSource === s.group,
        onToggle: () => setOpenSource(openSource === s.group ? null : s.group),
        openTool,
        onToggleTool: (name) => setOpenTool(openTool === name ? null : name)
      },
      s.group
    )) })
  ] });
}

// src/client/components/Card.tsx
var import_jsx_runtime6 = require("react/jsx-runtime");
function Card({ label, value, hint, warn }) {
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: warn ? "dtbx-card dtbx-card-warn" : "dtbx-card", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "dtbx-card-label", children: label }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "dtbx-card-value", children: value }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "dtbx-card-hint", children: hint })
  ] });
}

// src/client/components/SummaryCards.tsx
var import_jsx_runtime7 = require("react/jsx-runtime");
function SummaryCards({ t, report, calls, errors }) {
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "dtbx-cards", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
      Card,
      {
        label: t("card.startup"),
        value: `${compact(report.startup.total || report.current.cost)} tok`,
        hint: t("card.startupHint").replace("{tok}", compact(report.startup.parts.filter((p) => p.kind === "tools").reduce((n, p) => n + p.tokens, 0)))
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
      Card,
      {
        warn: report.current.unusedCost >= 2e3,
        label: t("card.unused"),
        value: `${compact(report.current.unusedCost)} tok`,
        hint: t("card.unusedHint").replace("{n}", fmt(report.current.unused)).replace("{days}", String(report.days))
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
      Card,
      {
        warn: calls > 0 && errors / calls >= 0.05,
        label: t("card.errors"),
        value: calls ? `${(errors / calls * 100).toFixed(1)}%` : "\u2013",
        hint: t("card.callsHint").replace("{n}", fmt(calls)).replace("{s}", fmt(report.sessions))
      }
    )
  ] });
}

// src/client/components/TipsPanel.tsx
var import_jsx_runtime8 = require("react/jsx-runtime");
function TipsPanel({ t, tips }) {
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("section", { className: "dtbx-panel", children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("h2", { className: "dtbx-h2", children: t("tips.title") }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("ul", { className: "dtbx-tips", children: tips.map((tip, i) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("li", { className: `dtbx-tip dtbx-tip-${tip.level}`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "dtbx-tip-dot" }),
      tip.text
    ] }, i)) }),
    tips.some((x) => x.level === "warn") && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "dtbx-note", children: t("tips.how") })
  ] });
}

// src/client/components/Toolbar.tsx
var import_jsx_runtime9 = require("react/jsx-runtime");
var RANGES = [7, 30, 90];
function Toolbar({ t, days, onDays, onRefresh, loading }) {
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "dtbx-toolbar", children: [
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "dtbx-sub", children: t("subtitle") }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "dtbx-end", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "dtbx-tabs", role: "tablist", children: RANGES.map((n) => /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", role: "tab", "aria-selected": days === n, className: "dtbx-tab", onClick: () => onDays(n), children: t("range.days").replace("{n}", String(n)) }, n)) }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "dtbx-btn", onClick: onRefresh, disabled: loading, children: t("refresh") })
    ] })
  ] });
}

// src/client/components/ToolboxPage.tsx
var import_jsx_runtime10 = require("react/jsx-runtime");
function ToolboxPage({ ctx }) {
  const t = (0, import_react3.useMemo)(() => ctx.locale.bind("toolbox"), [ctx]);
  const [days, setDays] = (0, import_react3.useState)(30);
  const { report, error, loading, reload } = useReport(days);
  const sources = (0, import_react3.useMemo)(() => report ? sourcesOf(report, t) : [], [report, t]);
  const tips = (0, import_react3.useMemo)(() => report ? tipsOf(report, sources, t) : [], [report, sources, t]);
  const totals = (0, import_react3.useMemo)(() => {
    var _a;
    const rows = (_a = report == null ? void 0 : report.rows) != null ? _a : [];
    const calls = rows.reduce((n, r) => n + r.calls, 0);
    const errors = rows.reduce((n, r) => n + r.errors, 0);
    return { calls, errors, maxCalls: Math.max(1, ...rows.map((r) => r.calls)) };
  }, [report]);
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "dtbx-root", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "dtbx-inner", children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Toolbar, { t, days, onDays: setDays, onRefresh: reload, loading }),
    error && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "dtbx-notice", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: t("error") }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "dtbx-btn", onClick: reload, children: t("retry") })
    ] }),
    !report && !error && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: "dtbx-muted", children: t("loading") }),
    report && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(SummaryCards, { t, report, calls: totals.calls, errors: totals.errors }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(TipsPanel, { t, tips }),
      report.startup.total > 0 && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Startup, { t, startup: report.startup }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(SourcesPanel, { t, sources, maxCalls: totals.maxCalls }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: "dtbx-note", children: t("how") })
    ] })
  ] }) });
}

// src/client/locales.ts
var zh = {
  "nav": "\u5DE5\u5177\u7528\u91CF\u4E0E\u542F\u52A8\u6210\u672C",
  "subtitle": "\u5DF2\u5B89\u88C5\u7684\u6BCF\u4E2A\u5DE5\u5177\u88AB\u8C03\u7528\u4E86\u591A\u5C11\u6B21\uFF0C\u4EE5\u53CA\u5B83\u5728\u6BCF\u4E2A\u65B0\u5BF9\u8BDD\u7684\u542F\u52A8\u4E0A\u4E0B\u6587\u4E2D\u5360\u7528\u591A\u5C11 token\u3002",
  "range.days": "{n} \u5929",
  "filter.removed": "\u663E\u793A\u5DF2\u79FB\u9664",
  "card.unused": "\u95F2\u7F6E\u5DE5\u5177\u7684\u6210\u672C",
  "card.errors": "\u5931\u8D25\u7684\u8C03\u7528",
  "card.unusedHint": "{n} \u4E2A\u5DE5\u5177\uFF0C{days} \u5929\u672A\u7528",
  "col.tool": "\u5DE5\u5177",
  "col.calls": "\u8C03\u7528",
  "col.errors": "\u9519\u8BEF",
  "col.time": "\u5E73\u5747\u8017\u65F6",
  "col.result": "\u7ED3\u679C\u5927\u5C0F",
  "col.cost": "\u6BCF\u4E2A\u5BF9\u8BDD",
  "col.last": "\u6700\u8FD1\u4F7F\u7528",
  "badge.unused": "\u672A\u4F7F\u7528",
  "badge.removed": "\u5DF2\u79FB\u9664",
  "badge.plugin": "\u63D2\u4EF6",
  "badge.errors": "\u9519\u8BEF\u591A",
  "group.builtin": "\u5185\u7F6E",
  "errors.title": "\u6700\u8FD1\u9519\u8BEF",
  "errors.none": "\u65E0\u9519\u8BEF\u8BB0\u5F55",
  "never": "\u4ECE\u672A",
  "empty": "\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u5DE5\u5177\u3002",
  "loading": "\u6B63\u5728\u8BFB\u53D6\u4F1A\u8BDD\u65E5\u5FD7\u2026",
  "error": "\u8BFB\u53D6\u5931\u8D25",
  "retry": "\u91CD\u8BD5",
  "refresh": "\u5237\u65B0",
  "how": "token \u6570\u4E3A\u4F30\u7B97\uFF08\u5B57\u7B26 \xF7 4\uFF09\u3002\u201C\u5DF2\u53D1\u9001\u201D\u662F\u7F13\u5B58\u524D\u7684\u91CF\u3002",
  "startup.title": "\u65B0\u5BF9\u8BDD\u7684\u542F\u52A8\u4E0A\u4E0B\u6587",
  "startup.total": "\u7EA6 {tok} token",
  "startup.hint": "\u6BCF\u4E2A\u65B0\u5BF9\u8BDD\u5728\u4F60\u8F93\u5165\u4E4B\u524D\u5C31\u5DF2\u5E26\u4E0A\u8FD9\u4E9B\u5185\u5BB9\uFF08\u53D6\u81EA\u6700\u8FD1\u4E00\u6B21\u4E3B\u5BF9\u8BDD\u7684\u7B2C\u4E00\u6B21\u8BF7\u6C42\uFF09\u3002",
  "card.startup": "\u65B0\u5BF9\u8BDD\u8D77\u6B65",
  "card.startupHint": "\u5176\u4E2D\u5DE5\u5177\u5B9A\u4E49 {tok}",
  "card.callsHint": "{n} \u6B21\u8C03\u7528 \xB7 {s} \u4E2A\u4F1A\u8BDD",
  "tips.title": "\u8981\u70B9",
  "tips.how": "\u8981\u5173\u95ED\u67D0\u4E2A\u6765\u6E90\uFF1A\u63D2\u4EF6\u9875 \u203A \u5DF2\u5B89\u88C5\uFF0C\u6216\u8BA9\u667A\u80FD\u4F53\u7528 plugin_manager\uFF08\u4F1A\u5148\u95EE\u4F60\uFF09\u3002",
  "tip.never": "{src} \u6BCF\u4E2A\u65B0\u5BF9\u8BDD\u90FD\u5360 {tok} token\uFF0C\u4F46\u6700\u8FD1 {days} \u5929\u4ECE\u672A\u4F7F\u7528\u3002\u53EF\u4EE5\u8003\u8651\u5173\u95ED\u3002",
  "tip.rare": "{src} \u6700\u8FD1 {days} \u5929\u53EA\u7528\u4E86 {n} \u6B21\uFF0C\u5374\u5728\u6BCF\u4E2A\u65B0\u5BF9\u8BDD\u5360 {tok} token\u3002",
  "tip.fails": "{tool} \u5728 {of} \u6B21\u8C03\u7528\u4E2D\u5931\u8D25 {n} \u6B21\uFF1A{why}",
  "tip.builtin": "{n} \u4E2A\u5185\u7F6E\u5DE5\u5177\u6700\u8FD1 {days} \u5929\u4ECE\u672A\u4F7F\u7528\uFF0C\u5408\u8BA1\u6BCF\u4E2A\u5BF9\u8BDD {tok} token\u3002",
  "tip.ok": "\u4E00\u5207\u6B63\u5E38\uFF1A\u6CA1\u6709\u95F2\u7F6E\u7684\u5927\u5DE5\u5177\u6765\u6E90\uFF0C\u4E5F\u6CA1\u6709\u7ECF\u5E38\u5931\u8D25\u7684\u5DE5\u5177\u3002",
  "sources.title": "\u5DE5\u5177\u6765\u6E90",
  "source.tool": "{n} \u4E2A\u5DE5\u5177",
  "source.tools": "{n} \u4E2A\u5DE5\u5177",
  "source.call": "{n} \u6B21\u8C03\u7528",
  "source.calls": "{n} \u6B21\u8C03\u7528",
  "source.cost": "\u6BCF\u4E2A\u5BF9\u8BDD {tok} token",
  "verdict.busy": "\u5E38\u7528",
  "verdict.rare": "\u5F88\u5C11\u7528",
  "verdict.never": "\u4ECE\u672A\u4F7F\u7528"
};
var en = {
  "nav": "Tool usage & startup cost",
  "subtitle": "How often each installed tool is used, and how many tokens it adds to the startup context of every new chat.",
  "range.days": "{n} days",
  "filter.removed": "Show removed",
  "card.unused": "Paid for, never used",
  "card.errors": "Failed calls",
  "card.unusedHint": "{n} tools not used in {days} days",
  "col.tool": "Tool",
  "col.calls": "Calls",
  "col.errors": "Errors",
  "col.time": "Avg time",
  "col.result": "Result",
  "col.cost": "Per chat",
  "col.last": "Last used",
  "badge.unused": "unused",
  "badge.removed": "removed",
  "badge.plugin": "Plugin",
  "badge.errors": "often fails",
  "group.builtin": "Built-in",
  "errors.title": "Recent errors",
  "errors.none": "No errors recorded",
  "never": "never",
  "empty": "No tools match.",
  "loading": "Reading session logs\u2026",
  "error": "Could not read stats",
  "retry": "Retry",
  "refresh": "Refresh",
  "how": 'Token numbers are estimates (chars \xF7 4). "Sent" is before prompt caching.',
  "startup.title": "Startup context of a new chat",
  "startup.total": "\u2248 {tok} tok",
  "startup.hint": "What every new chat carries before you type anything (from the newest main chat's first request).",
  "card.startup": "A new chat starts with",
  "card.startupHint": "{tok} of it are tool definitions",
  "card.callsHint": "{n} calls \xB7 {s} sessions",
  "tips.title": "What stands out",
  "tips.how": "To turn a source off: Plugins \u203A Installed, or ask an agent to use plugin_manager (it asks you first).",
  "tip.never": "{src} adds {tok} tok to every new chat but was not used in the last {days} days. Consider turning it off.",
  "tip.rare": "{src} was used only {n} times in {days} days, but adds {tok} tok to every new chat.",
  "tip.fails": "{tool} failed {n} of {of} calls: {why}",
  "tip.builtin": "{n} built-in tools were never used in {days} days ({tok} tok per chat together).",
  "tip.ok": "All good: no big unused tool sources and no tools that fail often.",
  "sources.title": "Tool sources",
  "source.tool": "{n} tool",
  "source.tools": "{n} tools",
  "source.call": "{n} call",
  "source.calls": "{n} calls",
  "source.cost": "{tok} tok per chat",
  "verdict.busy": "used a lot",
  "verdict.rare": "rarely used",
  "verdict.never": "never used"
};

// src/client/styles.ts
var STYLE_ID = "dtbx-styles";
var CSS = `
.dtbx-root {
  --dtbx-line: color-mix(in srgb, var(--dsw-alias-label-primary) 9%, transparent);
  --dtbx-fill: var(--dsw-alias-bg-skeleton);
  --dtbx-hover: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-skeleton));
  --dtbx-bar: color-mix(in srgb, var(--dsw-alias-label-primary) 55%, transparent);
  --dtbx-warn: var(--dsw-alias-state-warning-primary, #d29922);
  --dtbx-err: var(--dsw-alias-state-error-primary, #e5484d);
  --dtbx-ok: var(--dsw-alias-state-success-primary, #30a46c);
  --dtbx-c1: #8e7cc3; --dtbx-c2: #4f8fd9; --dtbx-c3: #9aa4b1; --dtbx-c4: #d9a441; --dtbx-c5: #3fa37a;
  font-family: inherit; color: var(--dsw-alias-label-primary);
}
.dtbx-root svg { fill: currentColor; }
.dtbx-root button, .dtbx-root input { font-family: inherit; }
.dtbx-inner { width: 100%; max-width: 1080px; margin: 0 auto; box-sizing: border-box; padding: 8px 0 32px; display: flex; flex-direction: column; gap: 16px; }
.dtbx-sub { margin: 0; font-size: 13.5px; color: var(--dsw-alias-label-caption); }
.dtbx-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.dtbx-tabs { display: flex; gap: 4px; flex-wrap: wrap; }
.dtbx-tab { border: none; background: transparent; padding: 6px 12px; border-radius: 8px; cursor: pointer; font-size: 13.5px; color: var(--dsw-alias-label-secondary); }
.dtbx-tab:hover { background: var(--dtbx-hover); color: var(--dsw-alias-label-primary); }
.dtbx-tab[aria-selected="true"] { background: var(--dtbx-fill); color: var(--dsw-alias-label-primary); }
.dtbx-end { display: flex; align-items: center; gap: 6px; }
.dtbx-check { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--dsw-alias-label-secondary); cursor: pointer; user-select: none; }
.dtbx-cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.dtbx-card { display: flex; flex-direction: column; gap: 4px; padding: 14px 16px; border-radius: 12px; background: var(--dtbx-fill); }
.dtbx-card-label { font-size: 12.5px; color: var(--dsw-alias-label-caption); }
.dtbx-card-value { font-size: 24px; font-weight: 600; font-variant-numeric: tabular-nums; }
.dtbx-card-hint { font-size: 12px; color: var(--dsw-alias-label-caption); }
.dtbx-card-warn .dtbx-card-value { color: var(--dtbx-warn); }
.dtbx-group-name { font-weight: 600; }
.dtbx-group-meta { margin-left: auto; display: flex; gap: 14px; font-size: 12.5px; color: var(--dsw-alias-label-caption); font-variant-numeric: tabular-nums; }
.dtbx-table { width: 100%; border-collapse: collapse; font-size: 13px; font-variant-numeric: tabular-nums; }
.dtbx-table th { text-align: right; font-weight: 500; font-size: 12px; color: var(--dsw-alias-label-caption); padding: 6px 14px; border-bottom: 1px solid var(--dtbx-line); white-space: nowrap; }
.dtbx-table th:first-child, .dtbx-table td:first-child { text-align: left; }
.dtbx-table td { text-align: right; padding: 7px 14px; border-bottom: 1px solid var(--dtbx-line); white-space: nowrap; }
.dtbx-table tr:last-child td { border-bottom: none; }
.dtbx-row { cursor: pointer; }
.dtbx-row:hover td { background: var(--dtbx-hover); }
.dtbx-name { display: flex; align-items: center; gap: 8px; min-width: 0; max-width: 360px; }
.dtbx-name-text { overflow: hidden; text-overflow: ellipsis; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12.5px; }
.dtbx-calls { display: inline-flex; align-items: center; gap: 8px; justify-content: flex-end; }
.dtbx-track { width: 64px; height: 6px; border-radius: 3px; background: var(--dtbx-line); overflow: hidden; }
.dtbx-fillbar { height: 100%; border-radius: 3px; background: var(--dtbx-bar); }
.dtbx-dim { color: var(--dsw-alias-label-caption); }
.dtbx-badge { flex: none; font-size: 11px; padding: 1px 7px; border-radius: 999px; background: var(--dtbx-fill); color: var(--dsw-alias-label-caption); }
.dtbx-badge-unused { color: var(--dtbx-warn); background: color-mix(in srgb, var(--dtbx-warn) 12%, transparent); }
.dtbx-badge-err { color: var(--dtbx-err); background: color-mix(in srgb, var(--dtbx-err) 10%, transparent); }
.dtbx-err-num { color: var(--dtbx-err); }
.dtbx-errors { padding: 8px 14px 12px; background: color-mix(in srgb, var(--dtbx-fill) 50%, transparent); }
.dtbx-errors-title { font-size: 12px; color: var(--dsw-alias-label-caption); margin-bottom: 6px; }
.dtbx-error { display: flex; gap: 10px; font-size: 12.5px; padding: 3px 0; white-space: normal; text-align: left; }
.dtbx-error time { flex: none; color: var(--dsw-alias-label-caption); font-variant-numeric: tabular-nums; }
.dtbx-error span { overflow-wrap: anywhere; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; }
.dtbx-panel { display: flex; flex-direction: column; gap: 10px; }
.dtbx-tips { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.dtbx-tip { display: flex; align-items: baseline; gap: 10px; padding: 10px 14px; border-radius: 10px; font-size: 13.5px; line-height: 1.45; background: var(--dtbx-fill); }
.dtbx-tip-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; transform: translateY(-1px); background: var(--dtbx-ok); }
.dtbx-tip-warn .dtbx-tip-dot { background: var(--dtbx-warn); }
.dtbx-tip-err .dtbx-tip-dot { background: var(--dtbx-err); }
.dtbx-sources { display: flex; flex-direction: column; border: 1px solid var(--dtbx-line); border-radius: 12px; overflow: hidden; }
.dtbx-table-wrap { overflow-x: auto; border-top: 1px solid var(--dtbx-line); }
.dtbx-source + .dtbx-source { border-top: 1px solid var(--dtbx-line); }
.dtbx-source-head { display: flex; align-items: center; gap: 10px; width: 100%; padding: 11px 14px; border: none; background: transparent; cursor: pointer; font-size: 13.5px; color: var(--dsw-alias-label-primary); text-align: left; }
.dtbx-source-head:hover { background: var(--dtbx-hover); }
.dtbx-chev { display: inline-block; width: 10px; color: var(--dsw-alias-label-caption); transition: transform 120ms ease; }
.dtbx-chev-open { transform: rotate(90deg); }
.dtbx-strong { color: var(--dsw-alias-label-primary); font-weight: 550; }
.dtbx-verdict-busy { color: var(--dtbx-ok); background: color-mix(in srgb, var(--dtbx-ok) 12%, transparent); }
.dtbx-verdict-rare { color: var(--dtbx-warn); background: color-mix(in srgb, var(--dtbx-warn) 12%, transparent); }
.dtbx-verdict-never { color: var(--dtbx-err); background: color-mix(in srgb, var(--dtbx-err) 10%, transparent); }
.dtbx-link { align-self: flex-start; border: none; background: transparent; padding: 0; cursor: pointer; font-size: 13px; color: var(--dsw-alias-label-secondary); text-decoration: underline; text-underline-offset: 2px; }
.dtbx-startup { display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; border-radius: 12px; border: 1px solid var(--dtbx-line); }
.dtbx-startup-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.dtbx-h2 { margin: 0; font-size: 15px; font-weight: 600; }
.dtbx-stack { display: flex; height: 10px; border-radius: 5px; overflow: hidden; background: var(--dtbx-line); }
.dtbx-stack span { height: 100%; }
.dtbx-legend { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 24px; font-size: 13px; }
.dtbx-legend-row { display: flex; align-items: center; gap: 8px; min-width: 0; }
.dtbx-dot { flex: none; width: 8px; height: 8px; border-radius: 2px; }
.dtbx-legend-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dtbx-legend-num { flex: none; color: var(--dsw-alias-label-caption); font-variant-numeric: tabular-nums; }
.dtbx-note { font-size: 12px; color: var(--dsw-alias-label-caption); }
.dtbx-notice { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 14px; border-radius: 10px; font-size: 13px; color: var(--dtbx-err); background: color-mix(in srgb, var(--dtbx-err) 8%, transparent); }
.dtbx-btn { border: 1px solid var(--dtbx-line); background: transparent; border-radius: 8px; padding: 5px 10px; font-size: 13px; cursor: pointer; color: var(--dsw-alias-label-primary); }
.dtbx-btn:hover { background: var(--dtbx-hover); }
.dtbx-btn:disabled { opacity: 0.5; cursor: default; }
.dtbx-muted { color: var(--dsw-alias-label-caption); font-size: 13px; }
@media (max-width: 760px) {
  .dtbx-cards { grid-template-columns: 1fr; }
  .dtbx-group-meta span:not(.dtbx-strong) { display: none; }
  .dtbx-legend { grid-template-columns: 1fr; }
  .dtbx-hide-narrow { display: none; }
}
`;
function ensureStyles() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
  const el2 = document.createElement("style");
  el2.id = STYLE_ID;
  el2.textContent = CSS;
  document.head.appendChild(el2);
}

// node_modules/dsh-update-kit/src/api.js
function createApi(getManager, newId = () => globalThis.crypto.randomUUID()) {
  return {
    /** Newest stable update for `name`: { installed, registry, target, blocked } or null when none/not updatable. */
    async latest(name) {
      var _a;
      const manager = getManager();
      if (!manager) return null;
      const answer = await manager.listVersions(name, {});
      if (!answer.ok || answer.value.status !== "listed") return null;
      const { installed, registry, versions } = answer.value;
      const stable = versions.filter((v) => !v.prerelease && v.bundle && !v.deprecated);
      if (stable.length === 0) return null;
      const usable = stable.find((v) => !v.incompatible);
      return { installed, registry, target: (_a = usable == null ? void 0 : usable.version) != null ? _a : null, newest: stable[0].version, blocked: usable === void 0 };
    },
    /** Install `version` over the installed copy. Resolves { ok, restart, message }; never throws. */
    async update(name, version, registry) {
      var _a;
      const manager = getManager();
      if (!manager) return { ok: false, message: "dsh is not ready, reload and try again" };
      try {
        const answer = await manager.updateBundle(name, version, { registry, requestId: newId() });
        if (!answer.ok) return { ok: false, message: answer.error.message };
        const { step, result } = answer.value;
        const failed = result.application === "failed" || result.application === "cancelled";
        if (step !== "install" || failed) return { ok: false, message: `Update ${(_a = result.application) != null ? _a : "failed"} (${step})` };
        return { ok: true, restart: result.application === "restart-required" };
      } catch (e) {
        return { ok: false, message: `Update failed (${e.message})` };
      }
    }
  };
}

// node_modules/dsh-update-kit/src/css.js
var STYLE_ID2 = "dsk2-style";
var CSS2 = `
.dsk2-root { --dsk2-line: color-mix(in srgb, var(--dsw-alias-label-primary, #888) 12%, transparent);
  position: fixed; right: 16px; bottom: 16px; z-index: 9999;
  display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.dsk2-pill { display: inline-flex; align-items: center; gap: 8px; padding: 7px 12px 7px 10px; border-radius: 999px; font: inherit; font-size: 12.5px; font-weight: 550;
  color: var(--dsw-alias-label-primary, #111); background: var(--dsw-alias-bg-base, #fff); border: 1px solid var(--dsk2-line); cursor: pointer;
  box-shadow: 0 6px 20px rgba(0,0,0,.16); transition: background 120ms ease; }
.dsk2-pill:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12)); }
.dsk2-pill:focus-visible { outline: 2px solid var(--dsw-alias-label-secondary, #666); outline-offset: 2px; }
.dsk2-card { box-sizing: border-box; width: 348px; max-width: calc(100vw - 32px);
  max-height: min(60vh, 520px); overflow: auto; padding: 6px; border-radius: 16px; font: 13px/1.4 inherit; font-family: inherit;
  color: var(--dsw-alias-label-primary, #111); background: var(--dsw-alias-bg-base, #fff);
  border: 1px solid var(--dsk2-line); box-shadow: 0 12px 40px rgba(0,0,0,.22), 0 2px 8px rgba(0,0,0,.08);
  }
.dsk2-enter { animation: dsk2-in 220ms cubic-bezier(.2,.8,.2,1); }
@keyframes dsk2-in { from { opacity: 0; transform: translateY(8px) scale(.98); } }
@media (prefers-reduced-motion: reduce) { .dsk2-enter, .dsk2-spin, .dsk2-bar::after { animation: none !important; } }
.dsk2-head { display: flex; align-items: center; gap: 8px; padding: 8px 10px 6px; font-weight: 600; font-size: 13px; }
.dsk2-head svg { flex: none; color: var(--dsw-alias-label-secondary, #666); }
.dsk2-count { margin-left: auto; min-width: 18px; padding: 0 6px; border-radius: 9px; text-align: center; font-size: 11.5px; font-weight: 600;
  background: var(--dsw-alias-bg-skeleton, rgba(127,127,127,.15)); color: var(--dsw-alias-label-secondary, #666); }
.dsk2-close { margin-left: 4px; padding: 4px 6px; }
.dsk2-summary { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 2px 10px 10px; min-height: 28px; }
.dsk2-summary .dsk2-note { white-space: normal; }
.dsk2-list { border-top: 1px solid var(--dsk2-line); }
.dsk2-foot { display: flex; justify-content: center; padding: 6px 0 2px; border-top: 1px solid var(--dsk2-line); }
.dsk2-row { display: flex; flex-direction: column; gap: 8px; padding: 10px; border-radius: 12px; }
.dsk2-row + .dsk2-row { border-top: 1px solid var(--dsk2-line); border-radius: 0; }
.dsk2-main { display: flex; align-items: center; gap: 10px; min-width: 0; }
.dsk2-icon { flex: none; display: inline-flex; color: var(--dsw-alias-label-secondary, #666); }
.dsk2-ok { color: var(--dsw-alias-state-success-primary, #1a9d55); }
.dsk2-warn { color: var(--dsw-alias-state-warning-primary, #c77d0a); }
.dsk2-err { color: var(--dsw-alias-state-error-primary, #d33); }
.dsk2-text { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.dsk2-name { font-weight: 550; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsk2-sub { font-size: 12px; color: var(--dsw-alias-label-caption, #888); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsk2-sub b { font-weight: 550; color: var(--dsw-alias-label-secondary, #666); font-variant-numeric: tabular-nums; }
.dsk2-actions { display: flex; justify-content: flex-end; gap: 6px; }
.dsk2-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 6px 12px; border-radius: 9px; border: 1px solid transparent;
  font: inherit; font-size: 12.5px; font-weight: 550; line-height: 1.2; cursor: pointer; white-space: nowrap;
  transition: background 120ms ease, opacity 120ms ease, color 120ms ease; }
.dsk2-btn:focus-visible { outline: 2px solid var(--dsw-alias-label-secondary, #666); outline-offset: 2px; }
.dsk2-btn:disabled { opacity: .4; cursor: default; }
.dsk2-primary { background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-label-primary, #111)); color: var(--dsw-alias-label-primary-inverted, var(--dsw-alias-bg-base, #fff)); }
.dsk2-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover, var(--dsw-alias-label-primary, #111)); opacity: .88; }
.dsk2-ghost { background: transparent; color: var(--dsw-alias-label-secondary, #666); }
.dsk2-ghost:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12)); color: var(--dsw-alias-label-primary, #111); }
.dsk2-bar-actions { padding: 0 10px 8px; }
.dsk2-bar { position: relative; height: 3px; border-radius: 2px; overflow: hidden; background: var(--dsw-alias-bg-skeleton, rgba(127,127,127,.15)); }
.dsk2-bar::after { content: ''; position: absolute; inset: 0 auto 0 0; width: 38%; border-radius: 2px; background: var(--dsw-alias-label-primary, #111); opacity: .75;
  animation: dsk2-slide 1.1s ease-in-out infinite; }
@keyframes dsk2-slide { from { transform: translateX(-100%); } to { transform: translateX(270%); } }
.dsk2-spin { animation: dsk2-rot 900ms linear infinite; }
@keyframes dsk2-rot { to { transform: rotate(360deg); } }
.dsk2-note { font-size: 12px; color: var(--dsw-alias-label-secondary, #666); }
.dsk2-inline { position: static; width: 100%; max-width: 640px; max-height: none; box-shadow: none; animation: none; }
.dsk2-empty { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; padding: 14px 12px 12px; }
/* Blue dot on the Plugins icon (the panel glyph holding the plugin pinwheel). */
html[data-dsk2-updates] [class*="_panelGlyph"]:has(svg[data-icon^="dsw-icon-plugin-pinwheel"]) { position: relative; }
html[data-dsk2-updates] [class*="_panelGlyph"]:has(svg[data-icon^="dsw-icon-plugin-pinwheel"])::after {
  content: ''; position: absolute; top: -3px; right: -4px; width: 8px; height: 8px; border-radius: 50%; pointer-events: none;
  background: var(--dsw-alias-state-info-primary, #3b82f6); box-shadow: 0 0 0 2px var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-base, #fff)); }
.dsk2-msg { font-size: 12px; color: var(--dsw-alias-state-error-primary, #d33); }
`;
function ensureCardStyles() {
  if (document.getElementById(STYLE_ID2)) return;
  const el2 = document.createElement("style");
  el2.id = STYLE_ID2;
  el2.textContent = CSS2;
  document.head.appendChild(el2);
}

// node_modules/dsh-update-kit/src/icons.js
var NS = "http://www.w3.org/2000/svg";
var PATHS = {
  up: ["M12 19V5", "m5 12 7-7 7 7"],
  check: ["M20 6 9 17l-5-5"],
  spin: ["M21 12a9 9 0 1 1-6.2-8.55"],
  warn: ["M12 9v4", "M12 17h.01", "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"],
  restart: ["M21 12a9 9 0 1 1-2.64-6.36", "M21 3v6h-6"],
  clock: ["M12 6v6l4 2", "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z"],
  chevron: ["m6 9 6 6 6-6"],
  error: ["M12 8v4", "M12 16h.01", "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z"]
};
function icon(name, cls = "") {
  const s = document.createElementNS(NS, "svg");
  for (const [k, v] of Object.entries({ width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" })) s.setAttribute(k, v);
  if (cls) s.setAttribute("class", cls);
  for (const d of PATHS[name]) {
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", d);
    s.append(p);
  }
  return s;
}

// node_modules/dsh-update-kit/src/card.js
var el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== void 0) e.textContent = text;
  return e;
};
var button = (label, onClick, kind = "ghost") => {
  const b = el("button", `dsk2-btn dsk2-${kind}`, label);
  b.type = "button";
  b.onclick = onClick;
  return b;
};
var sub = (...parts) => {
  const s = el("span", "dsk2-sub");
  for (const p of parts) s.append(typeof p === "string" ? p : Object.assign(el("b"), { textContent: p.b }));
  return s;
};
var count = (rows, ...phases) => [...rows.values()].filter((r) => phases.includes(r.phase)).length;
var plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
function describe(name, r, a) {
  const later = button("Later", () => a.dismiss(name));
  switch (r.phase) {
    case "queued":
      return { icon: ["clock", ""], sub: sub("Waiting \xB7 ", { b: r.to }) };
    case "running":
      return { icon: ["spin", "", "dsk2-spin"], sub: sub("Installing ", { b: r.to }, "\u2026"), bar: true };
    case "restarting":
      return { icon: ["spin", "", "dsk2-spin"], sub: sub("Restarting dsh\u2026"), bar: true };
    case "error":
      return { icon: ["error", "dsk2-err"], sub: sub(r.msg), foot: [later, button("Retry", () => a.update(name), "primary")] };
    case "done":
      return { icon: ["check", "dsk2-ok"], sub: sub("Updated to ", { b: r.from }) };
    case "restart":
      return { icon: ["restart", "dsk2-warn"], sub: sub("Updated to ", { b: r.from }, " \xB7 needs a restart") };
    default:
      if (r.blocked) return { icon: ["warn", "dsk2-warn"], sub: sub("Version ", { b: r.newest }, " needs a different dsh"), foot: [later] };
      return { icon: ["up", ""], sub: sub({ b: r.from }, " \u2192 ", { b: r.to }), action: button("Update", () => a.update(name), "ghost") };
  }
}
function buildRow(name, r, a) {
  var _a;
  const d = describe(name, r, a);
  const row = el("div", "dsk2-row");
  const main = el("div", "dsk2-main");
  const ic = el("span", `dsk2-icon ${(_a = d.icon[1]) != null ? _a : ""}`);
  ic.append(icon(d.icon[0], d.icon[2]));
  const title = el("span", "dsk2-name", name);
  title.title = name;
  const text = el("div", "dsk2-text");
  text.append(title, d.sub);
  main.append(ic, text);
  if (d.action) main.append(d.action);
  row.append(main);
  if (d.bar) row.append(el("div", "dsk2-bar"));
  if (d.foot) {
    const f = el("div", "dsk2-actions");
    f.append(...d.foot);
    row.append(f);
  }
  return row;
}
function pillState(rows) {
  const restart = count(rows, "restart"), busy = count(rows, "queued", "running"), failed = count(rows, "error");
  if (restart) return ["restart", "dsk2-warn", "Restart needed"];
  const finished = count(rows, "done", "restart", "error");
  if (busy) return ["spin", "", `Updating ${finished + 1} of ${finished + busy}\u2026`];
  if (failed) return ["error", "dsk2-err", `${plural(failed, "update")} failed`];
  const waiting = count(rows, "idle");
  return ["up", "", waiting ? `${plural(waiting, "update")} available` : "Plugins up to date"];
}
function overview(rows, a) {
  const idle = [...rows.values()].filter((r) => r.phase === "idle" && !r.blocked).length;
  const busy = count(rows, "queued", "running"), restart = count(rows, "restart"), done = count(rows, "done"), finished = count(rows, "done", "restart", "error");
  if (restart) return { text: `${plural(restart, "update")} installed \xB7 restart dsh to apply`, button: button("Restart now", a.restartNow, "primary") };
  if (busy) return { text: `Installing ${finished + 1} of ${finished + busy}\u2026` };
  if (idle >= 1) return { text: `${plural(idle, "plugin")} can be updated`, button: idle >= 2 ? button("Update all", a.updateAll, "primary") : null };
  if (done) return { text: `${plural(done, "update")} installed`, button: button("Reload", a.reload, "primary") };
  return { text: "" };
}
function buildPanel(rows, a, { collapse, enter }) {
  const o = overview(rows, a);
  const head = el("div", "dsk2-head");
  head.append(icon("up"), el("span", "", "Plugin updates"), el("span", "dsk2-count", String(rows.size)));
  if (collapse) {
    const close = button("", a.toggle, "ghost");
    close.classList.add("dsk2-close");
    close.setAttribute("aria-label", "Collapse");
    close.append(icon("chevron"));
    head.append(close);
  }
  const summary = el("div", "dsk2-summary");
  summary.append(el("span", "dsk2-note", o.text));
  if (o.button) summary.append(o.button);
  const list = el("div", "dsk2-list");
  list.append(...[...rows].map(([name, r]) => buildRow(name, r, a)));
  const panel = el("div", "dsk2-card");
  panel.append(head, summary, list);
  if (count(rows, "idle") >= 2 && !count(rows, "queued", "running")) {
    const foot = el("div", "dsk2-foot");
    foot.append(button("Hide for now", a.dismissAll));
    panel.append(foot);
  }
  return panel;
}
function createCard() {
  let host = null;
  let wasOpen = false;
  return {
    render({ rows, open, ...actions }) {
      if (rows.size === 0) {
        host == null ? void 0 : host.remove();
        host = null;
        return;
      }
      if (!host) {
        ensureCardStyles();
        host = el("div", "dsk2-root");
        host.setAttribute("role", "status");
        host.setAttribute("aria-live", "polite");
        host.dataset.dshUpdateKit = "";
        document.body.appendChild(host);
      }
      const [pillIcon, tone, label] = pillState(rows);
      const pill = el("button", `dsk2-pill ${tone}`);
      pill.type = "button";
      pill.setAttribute("aria-expanded", String(open));
      pill.onclick = actions.toggle;
      pill.append(icon(pillIcon, pillIcon === "spin" ? "dsk2-spin" : ""), el("span", "", label));
      if (!open) {
        wasOpen = false;
        return host.replaceChildren(pill);
      }
      const panel = buildPanel(rows, { ...actions }, { collapse: true });
      if (!wasOpen) panel.classList.add("dsk2-enter");
      wasOpen = true;
      host.replaceChildren(panel, pill);
    },
    destroy() {
      host == null ? void 0 : host.remove();
      host = null;
    }
  };
}
function createInlineView(container) {
  return {
    render({ rows, ...actions }) {
      ensureCardStyles();
      if (rows.size === 0) {
        const empty = el("div", "dsk2-card dsk2-inline dsk2-empty");
        empty.append(el("span", "dsk2-note", "All plugins are up to date."), button("Check for updates", actions.checkNow, "ghost"));
        return container.replaceChildren(empty);
      }
      const panel = buildPanel(rows, actions, { collapse: false });
      panel.classList.add("dsk2-inline");
      container.replaceChildren(panel);
    },
    destroy() {
      container.replaceChildren();
    }
  };
}

// node_modules/dsh-update-kit/src/constants.js
var GLOBAL_KEY = "__dshUpdateKit.v2";
var DISMISS_KEY = "dshUpdateKit.dismissed";
var FIRST_CHECK_MS = 3e3;
var CHECK_EVERY_MS = 15 * 6e4;
var CLICK_REFRESH_GAP_MS = 5e3;
var FOCUS_REFRESH_GAP_MS = 2 * 6e4;
var TAB_ID = "dsh-update-kit";

// node_modules/dsh-update-kit/src/dot.js
function createIndicator(doc = document) {
  return (on) => {
    if (on) ensureCardStyles();
    doc.documentElement.toggleAttribute("data-dsk2-updates", on);
  };
}

// node_modules/dsh-update-kit/src/dismissed.js
function createDismissed(storage = globalThis.localStorage) {
  const read = () => {
    try {
      return JSON.parse(storage.getItem(DISMISS_KEY) || "{}");
    } catch {
      return {};
    }
  };
  return {
    has: (name, version) => read()[name] === version,
    add: (name, version) => {
      try {
        storage.setItem(DISMISS_KEY, JSON.stringify({ ...read(), [name]: version }));
      } catch {
      }
    }
  };
}

// node_modules/dsh-update-kit/src/kit.js
function createKit({ api, restart, dismissed, view, indicator = () => {
}, reload = () => location.reload() }) {
  const views = /* @__PURE__ */ new Set([view]);
  const names = /* @__PURE__ */ new Set();
  const rows = /* @__PURE__ */ new Map();
  let open = false;
  let timer = 0;
  let dead = false;
  let checking = false;
  const render = () => {
    if (dead) return;
    indicator([...rows.values()].some((r) => !r.blocked));
    const state = { rows, open, toggle, update, updateAll, dismiss, dismissAll, restartNow, reload, checkNow: check };
    const floating = views.size > 1 ? { ...state, rows: /* @__PURE__ */ new Map() } : state;
    let first = true;
    for (const v of views) {
      v.render(first ? floating : state);
      first = false;
    }
  };
  const schedule = (ms) => {
    if (!dead) {
      clearTimeout(timer);
      timer = setTimeout(check, ms);
    }
  };
  const toggle = () => {
    open = !open;
    render();
  };
  async function checkOne(name) {
    var _a;
    const row = rows.get(name);
    if (row && row.phase !== "idle") return;
    const found = await api.latest(name).catch(() => null);
    if (!found) return rows.delete(name);
    const shown = (_a = found.target) != null ? _a : found.newest;
    if (dismissed.has(name, shown)) return rows.delete(name);
    rows.set(name, { from: found.installed, to: found.target, newest: found.newest, registry: found.registry, blocked: found.blocked, phase: "idle" });
  }
  async function check() {
    if (dead || checking) return;
    checking = true;
    try {
      for (const name of [...names]) await checkOne(name);
    } finally {
      checking = false;
    }
    render();
    schedule(CHECK_EVERY_MS);
  }
  async function install(name) {
    const row = rows.get(name);
    Object.assign(row, { phase: "running", msg: "" });
    render();
    const result = await api.update(name, row.to, row.registry);
    if (!result.ok) Object.assign(row, { phase: "error", msg: result.message });
    else {
      Object.assign(row, { from: row.to, phase: result.restart ? "restart" : "done", canRestart: result.restart && await restart.supported() });
      if (result.restart) open = true;
    }
    render();
  }
  function update(name) {
    const row = rows.get(name);
    if (row && (row.phase === "idle" || row.phase === "error") && !row.blocked) return install(name);
  }
  async function updateAll() {
    var _a;
    const queue = [...rows].filter(([, r]) => (r.phase === "idle" || r.phase === "error") && !r.blocked).map(([n]) => n);
    for (const n of queue) rows.get(n).phase = "queued";
    open = true;
    render();
    for (const n of queue) if (((_a = rows.get(n)) == null ? void 0 : _a.phase) === "queued") await install(n);
  }
  async function restartNow() {
    const waiting = [...rows.values()].filter((r) => r.phase === "restart");
    for (const r of waiting) Object.assign(r, { phase: "restarting", msg: "" });
    render();
    const result = await restart.run();
    if (result.ok) return reload();
    for (const r of waiting) Object.assign(r, { phase: "restart", msg: result.message });
    render();
  }
  function dismiss(name) {
    var _a;
    const row = rows.get(name);
    dismissed.add(name, (_a = row.to) != null ? _a : row.newest);
    rows.delete(name);
    render();
  }
  function dismissAll() {
    var _a;
    for (const [name, row] of [...rows]) if (row.phase === "idle") {
      dismissed.add(name, (_a = row.to) != null ? _a : row.newest);
      rows.delete(name);
    }
    render();
  }
  return {
    names,
    rows,
    check,
    render,
    add(name) {
      names.add(name);
      schedule(FIRST_CHECK_MS);
    },
    // A plugin being updated unloads and reloads itself: keep its row so the queue survives that.
    remove(name) {
      var _a;
      names.delete(name);
      if (((_a = rows.get(name)) == null ? void 0 : _a.phase) === "idle") rows.delete(name);
      render();
    },
    /** Another place that shows the overview (the Plugins page tab). Returns the remover. */
    addView(v) {
      views.add(v);
      render();
      return () => {
        views.delete(v);
        v.destroy();
      };
    },
    destroy() {
      dead = true;
      clearTimeout(timer);
      indicator(false);
      for (const v of views) v.destroy();
    }
  };
}

// node_modules/dsh-update-kit/src/pluginsTab.js
var import_react4 = require("react");
function makeUpdatesTab(kit) {
  return function UpdatesTab() {
    const ref = (0, import_react4.useRef)(null);
    (0, import_react4.useEffect)(() => {
      const view = createInlineView(ref.current);
      return kit.addView(view);
    }, []);
    return (0, import_react4.createElement)("div", { ref, className: "dsk2-tab", style: { padding: "8px 4px" } });
  };
}
function registerTab(ctx, Tab) {
  return ctx.slots.inject("plugins.tab", () => ctx.slots.register({ name: "plugins.tab", id: TAB_ID, order: 5, label: () => "Updates" }, Tab));
}

// node_modules/dsh-update-kit/src/restart.js
var RESTART_ROUTE = "api/dsh-update-kit/restart";
var WAIT_TRIES = 120;
function createRestart(fetchFn = (...a) => fetch(...a), sleep = (ms) => new Promise((r) => setTimeout(r, ms))) {
  const info = async () => {
    try {
      const r = await fetchFn(RESTART_ROUTE, { cache: "no-store" });
      return r.ok ? await r.json() : null;
    } catch {
      return null;
    }
  };
  return {
    /** Does the host half exist and know how to restart this dsh? */
    supported: async () => {
      var _a;
      return ((_a = await info()) == null ? void 0 : _a.supported) === true;
    },
    /** Restart, then wait until a server with a different boot id answers. Resolves { ok, message? }. */
    async run() {
      var _a;
      const before = await info();
      let res;
      try {
        res = await fetchFn(RESTART_ROUTE, { method: "POST" });
      } catch (e) {
        return { ok: false, message: e.message };
      }
      if (!res.ok) return { ok: false, message: (_a = (await res.json().catch(() => ({}))).error) != null ? _a : `HTTP ${res.status}` };
      for (let i = 0; i < WAIT_TRIES; i++) {
        await sleep(1e3);
        const now = await info();
        if ((now == null ? void 0 : now.boot) && now.boot !== (before == null ? void 0 : before.boot)) return { ok: true };
      }
      return { ok: false, message: "dsh did not come back within 2 minutes" };
    }
  };
}

// node_modules/dsh-update-kit/src/triggers.js
var PLUGINS_ICON = 'svg[data-icon^="dsw-icon-plugin-pinwheel"]';
function installRefreshTriggers(check, doc = document, now = Date.now) {
  let last = 0;
  const run = (gap) => {
    const t = now();
    if (t - last >= gap) {
      last = t;
      check();
    }
  };
  const onClick = (e) => {
    var _a, _b, _c;
    const row = (_b = (_a = e.target) == null ? void 0 : _a.closest) == null ? void 0 : _b.call(_a, 'button, a, [role="button"]');
    if ((_c = row == null ? void 0 : row.querySelector) == null ? void 0 : _c.call(row, PLUGINS_ICON)) run(CLICK_REFRESH_GAP_MS);
  };
  const onVisible = () => {
    if (doc.visibilityState === "visible") run(FOCUS_REFRESH_GAP_MS);
  };
  doc.addEventListener("click", onClick, true);
  doc.addEventListener("visibilitychange", onVisible);
  return () => {
    doc.removeEventListener("click", onClick, true);
    doc.removeEventListener("visibilitychange", onVisible);
  };
}

// node_modules/dsh-update-kit/src/index.js
function registerUpdateNotice(ctx, packageName) {
  var _a, _b, _c;
  const manager = (_a = ctx == null ? void 0 : ctx.remote) == null ? void 0 : _a.pluginManager;
  if (typeof document === "undefined" || !manager) return () => {
  };
  const shared = (_c = window[_b = GLOBAL_KEY]) != null ? _c : window[_b] = createShared();
  shared.providers.set(packageName, manager);
  shared.ctxs.set(packageName, ctx);
  shared.kit.add(packageName);
  claimTab(shared, packageName, ctx);
  return () => {
    shared.providers.delete(packageName);
    shared.ctxs.delete(packageName);
    shared.kit.remove(packageName);
    if (shared.kit.names.size === 0) {
      shared.off();
      shared.kit.destroy();
      delete window[GLOBAL_KEY];
    }
  };
}
function createShared() {
  const providers = /* @__PURE__ */ new Map();
  const api = createApi(() => {
    var _a;
    return (_a = providers.values().next().value) != null ? _a : null;
  });
  const kit = createKit({ api, restart: createRestart(), dismissed: createDismissed(), view: createCard(), indicator: createIndicator() });
  const shared = { kit, providers, ctxs: /* @__PURE__ */ new Map(), tabOwner: null, Tab: makeUpdatesTab(kit) };
  shared.off = installRefreshTriggers(() => kit.check());
  return shared;
}
function claimTab(shared, name, ctx) {
  if (shared.tabOwner) return;
  shared.tabOwner = name;
  try {
    ctx.effect(() => {
      const off = registerTab(ctx, shared.Tab);
      return () => {
        off == null ? void 0 : off();
        if (shared.tabOwner !== name) return;
        shared.tabOwner = null;
        queueMicrotask(() => {
          for (const [n, c] of shared.ctxs) {
            claimTab(shared, n, c);
            if (shared.tabOwner) break;
          }
        });
      };
    }, "dsh-update-kit: Updates tab");
  } catch {
    shared.tabOwner = null;
  }
}

// src/client/index.tsx
var import_jsx_runtime11 = require("react/jsx-runtime");
var TAB_ID2 = "deep-toolbox";
var inject = ["slots", "locale", "remote", "remote:pluginManager"];
function apply(ctx) {
  ctx.effect(() => registerUpdateNotice(ctx, "deep-toolbox"), "deep-toolbox: update notice");
  ensureStyles();
  const Page = () => /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(ToolboxPage, { ctx });
  const t = ctx.locale.bind("toolbox");
  ctx.effect(() => ctx.locale.register("toolbox", { zh, en }), "deep-toolbox: dictionaries");
  ctx.effect(
    () => ctx.slots.inject("plugins.tab", () => ctx.slots.register({ name: "plugins.tab", id: TAB_ID2, order: 50, label: () => t("nav"), locale: "toolbox" }, Page)),
    "deep-toolbox: plugins tab"
  );
}

return module.exports;
}});
