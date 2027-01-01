import { instructionParts, labelFor, text } from './startup-parts.ts'
import { DAY, tokens } from './units.ts'
import type { SessionFacts, StartupPart } from './types.ts'

interface ParseState {
  facts: SessionFacts
  /** callId -> index into facts.calls */
  pending: Map<string, number>
  lastTime: number
  /** Startup parts collected until the first request; null afterwards. */
  early: StartupPart[] | null
}

/** Startup message (system prompt, instructions, skills…) seen before the first request. */
function onMessage(s: ParseState, e: any): void {
  if (!s.early) return
  const m = e.data?.message ?? e.data // v4 puts the message at data
  const kind: string = m?.source?.kind ?? ''
  if (kind === 'user') return // the user's own prompt is not startup overhead
  if (kind === 'agent-instructions') { s.early.push(...instructionParts(text(m.content))); return }
  const [k, label] = labelFor(kind)
  const tok = tokens(text(m?.content))
  if (tok > 0) s.early.push({ kind: k, label, tokens: tok })
}

/** A request's tool schemas: per-day usage, the newest config, and (first request) the startup context. */
function onRequestHeader(s: ParseState, e: any, time: number): void {
  const { facts } = s
  const defs: any[] = e.data?.header?.tools ?? []
  const names = defs.map(d => d.name as string)
  const day = Math.floor(time / DAY)
  for (const def of defs) {
    const cost = tokens(def)
    let use = facts.offered.get(def.name)
    if (!use) facts.offered.set(def.name, (use = new Map()))
    const d = use.get(day) ?? { req: 0, sent: 0, cost: 0, at: 0 }
    d.req++; d.sent += cost
    if (time >= d.at) { d.cost = cost; d.at = time }
    use.set(day, d)
  }
  if (!facts.latest || time >= facts.latest.time) facts.latest = { time, names }
  if (s.early) {
    if (facts.depth === 0) facts.startup = { time, parts: s.early, tools: defs.map(d => ({ name: d.name as string, tokens: tokens(d) })) }
    s.early = null
  }
}

function onToolCall(s: ParseState, e: any, time: number): void {
  s.pending.set(e.data?.callId, s.facts.calls.length)
  s.facts.calls.push({ name: e.data?.name ?? '?', time, ms: null, resultTok: null, error: null })
}

function onToolResult(s: ParseState, e: any, time: number): void {
  const m = e.data?.message
  const i = s.pending.get(m?.toolCallId)
  if (i === undefined) return
  s.pending.delete(m.toolCallId)
  const call = s.facts.calls[i]
  call.ms = time - call.time
  call.resultTok = tokens(m.content)
  if (m.isError) call.error = text(m.content).replace(/\s+/g, ' ').trim().slice(0, 300) || 'error'
}

/** Parse one session log (JSONL text). */
export function parseSession(raw: string): SessionFacts {
  const s: ParseState = {
    facts: { depth: 0, calls: [], offered: new Map(), latest: null, startup: null },
    pending: new Map(), lastTime: 0, early: [],
  }
  for (const line of raw.split('\n')) {
    if (!line) continue
    let e: any
    try { e = JSON.parse(line) } catch { continue }
    const time: number = typeof e.time === 'number' ? (s.lastTime = e.time) : s.lastTime
    switch (e.type) {
      case 'session': s.facts.depth = e.delegationDepth ?? 0; break
      case 'system/message':
      case 'user/message': onMessage(s, e); break
      case 'request/header': onRequestHeader(s, e, time); break
      case 'tool/call': onToolCall(s, e, time); break
      case 'tool/result': onToolResult(s, e, time); break
    }
  }
  return s.facts
}
