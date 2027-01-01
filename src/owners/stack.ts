import { isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'
import { packageOf } from './package-of.ts'

/** Registry plumbing between a plugin's register() call and our wrapper. */
const PLUMBING = new Set(['@deepseek-ai/cordis', '@deepseek-ai/dsh-tools', '@deepseek-ai/dsh-scope'])

/** File paths of a stack trace, top first (frame 0 = the function that made the Error). */
export function stackFiles(stack: string): string[] {
  const files: string[] = []
  for (const raw of stack.split('\n').slice(1)) {
    const m = raw.trim().match(/^at (?:.*?\()?(.+?):\d+:\d+\)?$/)
    if (!m) continue
    let file = m[1]
    if (file.startsWith('file://')) { try { file = fileURLToPath(file) } catch { continue } }
    if (isAbsolute(file)) files.push(file)
  }
  return files
}

/** The package that called register(): skip our wrapper (frame 0) and the registry plumbing. */
export function callerPackage(stack: string): string | undefined {
  for (const file of stackFiles(stack).slice(1)) {
    const pkg = packageOf(file)
    if (pkg && !PLUMBING.has(pkg)) return pkg
  }
  return undefined
}
