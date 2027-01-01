import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

/** dsh core packages count as built-in. */
export const isCore = (pkg: string): boolean => pkg.startsWith('@deepseek-ai/')

const pkgCache = new Map<string, string | undefined>()

function nameAt(dir: string): string | undefined {
  const pj = join(dir, 'package.json')
  if (!existsSync(pj)) return undefined
  try {
    const name = JSON.parse(readFileSync(pj, 'utf8')).name
    return typeof name === 'string' && name ? name : undefined
  } catch { return undefined /* unreadable */ }
}

/** Nearest package.json name above a file (cached per directory). */
export function packageOf(file: string): string | undefined {
  let dir = dirname(file)
  const seen: string[] = []
  for (let i = 0; i < 15; i++) {
    if (pkgCache.has(dir)) { const hit = pkgCache.get(dir); for (const d of seen) pkgCache.set(d, hit); return hit }
    seen.push(dir)
    const name = nameAt(dir)
    if (name) { for (const d of seen) pkgCache.set(d, name); return name }
    const up = dirname(dir)
    if (up === dir) break
    dir = up
  }
  for (const d of seen) pkgCache.set(d, undefined)
  return undefined
}
