import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'

/** $DSH_HOME/deep-toolbox/owners.json: tool name -> plugin package, shared with the CLI process. */
export const ownersFile = (): string =>
  join(process.env.DSH_HOME ?? join(homedir(), '.dsh'), 'deep-toolbox', 'owners.json')

/** tool name -> plugin package name; never throws. */
export function readOwners(file = ownersFile()): Record<string, string> {
  try { return JSON.parse(readFileSync(file, 'utf8')) ?? {} } catch { return {} }
}
