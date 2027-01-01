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
  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = CSS;
  document.head.appendChild(el);
}

// src/client/index.tsx
var import_jsx_runtime11 = require("react/jsx-runtime");
var TAB_ID = "deep-toolbox";
var inject = ["slots", "locale"];
function apply(ctx) {
  ensureStyles();
  const Page = () => /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(ToolboxPage, { ctx });
  const t = ctx.locale.bind("toolbox");
  ctx.effect(() => ctx.locale.register("toolbox", { zh, en }), "deep-toolbox: dictionaries");
  ctx.effect(
    () => ctx.slots.inject("plugins.tab", () => ctx.slots.register({ name: "plugins.tab", id: TAB_ID, order: 50, label: () => t("nav"), locale: "toolbox" }, Page)),
    "deep-toolbox: plugins tab"
  );
}

return module.exports;
}});
