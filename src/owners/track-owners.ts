import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { ownersFile, readOwners } from './file.ts'
import { isCore } from './package-of.ts'
import { callerPackage } from './stack.ts'

const ORIGINAL = Symbol.for('cordis.original')

/** Debounced writer for the owners map; keeps it in memory when the home is read-only. */
function debouncedSave(owners: Record<string, string>, file: string) {
  let timer: ReturnType<typeof setTimeout> | undefined
  return {
    save() {
      clearTimeout(timer)
      timer = setTimeout(() => {
        try { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, JSON.stringify(owners, null, 1)) } catch { /* read-only home: keep in memory */ }
      }, 500)
    },
    cancel: () => clearTimeout(timer),
  }
}

/** Start recording tool owners. Returns the undo function. */
export function trackOwners(ctx: any, file = ownersFile()): () => void {
  const svc = ctx.get?.('tools', false)
  const target = svc?.[ORIGINAL] ?? svc
  if (!target || typeof target.register !== 'function') return () => {}
  const original = target.register
  const owners = readOwners(file)
  const writer = debouncedSave(owners, file)
  target.register = function register(this: unknown, definition: any, ...rest: unknown[]) {
    const name = definition?.name
    if (typeof name === 'string' && !name.startsWith('mcp__')) {
      const pkg = callerPackage(new Error().stack ?? '')
      if (pkg && isCore(pkg)) { if (name in owners) { delete owners[name]; writer.save() } }
      else if (pkg && owners[name] !== pkg) { owners[name] = pkg; writer.save() }
    }
    return Reflect.apply(original, this, [definition, ...rest])
  }
  return () => { writer.cancel(); if (target.register !== original) target.register = original }
}
