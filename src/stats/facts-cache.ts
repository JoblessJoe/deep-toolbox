import { readFileSync } from 'node:fs'
import { parseSession } from './parse-session.ts'
import { decodeZstdFrames } from './zstd.ts'
import type { SessionFile } from './session-files.ts'
import type { SessionFacts } from './types.ts'

const cache = new Map<string, { key: string; facts: SessionFacts }>()

// ponytail: parses synchronously on the host event loop (~1-2 s cold for ~100
// sessions, then only changed files). Move to a worker if logs grow a lot.
/** Parsed facts of one log, cached by mtime + size; null when unreadable right now. */
export function factsFor(file: SessionFile): SessionFacts | null {
  const key = `${file.mtimeMs}:${file.size}`
  const hit = cache.get(file.path)
  if (hit?.key === key) return hit.facts
  try {
    const facts = parseSession(decodeZstdFrames(readFileSync(file.path)))
    cache.set(file.path, { key, facts })
    return facts
  } catch {
    return null // unreadable right now: skip this round
  }
}

/** Forget logs that no longer exist. */
export function pruneCache(seen: Set<string>): void {
  for (const path of cache.keys()) if (!seen.has(path)) cache.delete(path)
}
