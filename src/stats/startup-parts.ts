import { groupOf, sourceLabel } from './groups.ts'
import { tokens } from './units.ts'
import type { SessionFacts, StartupPart } from './types.ts'

/** Text of a message's content: a string, or the `text` of each block. */
export const text = (content: unknown): string =>
  typeof content === 'string' ? content
    : Array.isArray(content) ? content.map((c: any) => (typeof c?.text === 'string' ? c.text : '')).join('') : ''

/**
 * One part per instruction file: dsh prefixes each with "Instructions from:
 * <path>". The wrapper text before the first file counts as "Other".
 */
export function instructionParts(body: string): StartupPart[] {
  const parts: StartupPart[] = []
  let file = '', buf = ''
  const flush = () => {
    if (buf.trim()) parts.push(file ? { kind: 'instructions', label: file, tokens: tokens(buf) } : { kind: 'context', label: 'Other', tokens: tokens(buf) })
  }
  for (const line of body.split('\n')) {
    const from = line.match(/^Instructions from: (.+)$/)
    if (from) { flush(); file = from[1].trim(); buf = '' }
    buf += line + '\n'
  }
  flush()
  return parts
}

const SOURCE_LABEL: Record<string, [StartupPart['kind'], string]> = {
  'system-prompt': ['system', 'System prompt'],
  'skill-catalog': ['skills', 'Skill list'],
  'runtime-context': ['context', 'Other'],
  'working-directory': ['context', 'Other'],
  'time-context': ['context', 'Other'],
}

/** Kind + label for a startup message's `source.kind`. */
export const labelFor = (sourceKind: string): [StartupPart['kind'], string] =>
  SOURCE_LABEL[sourceKind] ?? ['context', sourceKind || 'Other']

/** Startup parts + the first request's tools summed per source (owners applied now, not at parse time). */
export function regroupTools(startup: NonNullable<SessionFacts['startup']>, owners: Record<string, string>): StartupPart[] {
  const groups = new Map<string, number>()
  for (const t of startup.tools) { const g = groupOf(t.name, owners); groups.set(g, (groups.get(g) ?? 0) + t.tokens) }
  return [...startup.parts, ...[...groups].map(([g, tok]) => ({ kind: 'tools' as const, label: sourceLabel(g), tokens: tok }))]
}

/**
 * Same label → one part; parts under 1 % and all "Other" bits fold into one
 * "Other" row at the end, so the chart stays readable.
 */
export function mergeParts(raw: StartupPart[]): StartupPart[] {
  const byLabel = new Map<string, StartupPart>()
  for (const p of raw) {
    const hit = byLabel.get(p.label)
    if (hit) hit.tokens += p.tokens
    else byLabel.set(p.label, { ...p })
  }
  const total = [...byLabel.values()].reduce((n, p) => n + p.tokens, 0)
  const keep: StartupPart[] = []
  let other = 0
  for (const p of byLabel.values()) {
    if (p.label === 'Other' || p.tokens < total * 0.01) other += p.tokens
    else keep.push(p)
  }
  keep.sort((a, b) => b.tokens - a.tokens)
  if (other > 0) keep.push({ kind: 'context', label: 'Other', tokens: other })
  return keep
}
