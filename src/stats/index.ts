// Turn dsh session logs into per-tool usage + cost numbers.
//
// dsh already records everything we need in its own session logs
// ($DSH_HOME/sessions/<cwd>/<session>/session.v{3,4}.jsonl.zstd):
//   tool/call       -> name, callId, time
//   tool/result     -> toolCallId, isError, content, time
//   request/header  -> the full tool schemas sent with each request
//   system/message + user/message (before the first request) -> startup context
// So there is no runtime hook and no database: read the logs, aggregate.
// Node builtins only (zstd via node:zlib, Node >= 22.15).

export { agentSummary } from './agent-summary.ts'
export { collect } from './collect.ts'
export { clampDays } from './units.ts'
export type { StartupPart, StatsReport, ToolRow } from './types.ts'
