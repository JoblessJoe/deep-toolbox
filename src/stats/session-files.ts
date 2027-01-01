import { readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'

export interface SessionFile { path: string; mtimeMs: number; size: number }

const LOG_NAMES = ['session.v4.jsonl.zstd', 'session.v3.jsonl.zstd']

export const sessionsRoot = (): string =>
  process.env.DSH_SESSIONS ?? join(process.env.DSH_HOME ?? join(homedir(), '.dsh'), 'sessions')

/** Every session log under `root` (<root>/<cwd>/<session>/session.v{4,3}.jsonl.zstd). */
export function* sessionFiles(root: string): Generator<SessionFile> {
  let dirs: string[] = []
  try { dirs = readdirSync(root) } catch { return }
  for (const dir of dirs) {
    let ids: string[] = []
    try { ids = readdirSync(join(root, dir)) } catch { continue }
    for (const id of ids) {
      for (const name of LOG_NAMES) {
        const path = join(root, dir, id, name)
        try { const st = statSync(path); yield { path, mtimeMs: st.mtimeMs, size: st.size }; break } catch { /* try next */ }
      }
    }
  }
}
