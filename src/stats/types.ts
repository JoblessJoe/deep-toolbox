export interface ToolRow {
  name: string
  /** `built-in`, `mcp:<server>` for `mcp__<server>__<tool>`, or `plugin:<name>` (see ../owners). */
  group: string
  calls: number
  /** Calls made by subagents (session delegationDepth > 0). */
  subCalls: number
  errors: number
  /** Mean call → result time, ms (null when no result was seen). */
  avgMs: number | null
  /** Mean result size, tokens (chars / 4). */
  avgResultTok: number | null
  /** Tokens the tool's schema adds to every request (chars / 4), newest size in range. */
  cost: number
  /** Sessions that offered this tool in range. */
  offeredIn: number
  /** Requests in range that carried this tool. */
  offeredRequests: number
  /** Schema tokens actually sent in range (before prompt caching). */
  sentTok: number
  /** Last call, epoch ms (0 = never in range). */
  lastUsed: number
  /** Offered in the newest main-agent request, i.e. still configured. */
  current: boolean
  /** Newest error messages, newest first (max 20). */
  recentErrors: { time: number; text: string }[]
}

/** One slice of the context every new chat starts with. */
export interface StartupPart {
  kind: 'system' | 'instructions' | 'context' | 'skills' | 'tools'
  label: string
  tokens: number
}

export interface StatsReport {
  days: number
  generatedAt: number
  sessions: number
  rows: ToolRow[]
  current: { tools: number; cost: number; unused: number; unusedCost: number }
  /** Newest main session's first request, biggest parts first (empty when unknown). */
  startup: { total: number; parts: StartupPart[] }
}

/** Per tool, per UTC day: requests carrying it, tokens sent, newest schema size. */
export type DayUse = Map<number, { req: number; sent: number; cost: number; at: number }>

/** Newest request header: time + tool names (main sessions define the current config). */
export interface LatestRequest { time: number; names: string[] }

/** Context of a session's first request. */
export interface StartupContext {
  time: number
  parts: StartupPart[]
  tools: { name: string; tokens: number }[]
}

/** What one session log contributes; cached per file (mtime + size). */
export interface SessionFacts {
  depth: number
  calls: { name: string; time: number; ms: number | null; resultTok: number | null; error: string | null }[]
  offered: Map<string, DayUse>
  latest: LatestRequest | null
  /** null for a subagent or a session without a request yet. */
  startup: StartupContext | null
}
