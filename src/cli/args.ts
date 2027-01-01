import { clampDays } from '../stats/index.ts'

export interface CliOptions { days: number; errorsFor: string | null; asJson: boolean; asAgent: boolean }

/** deep-toolbox [days=30] [--errors <tool>] [--json] [--agent] */
export function parseArgs(argv: string[]): CliOptions {
  const args = [...argv]
  const take = (flag: string): string | null => { const i = args.indexOf(flag); return i < 0 ? null : (args.splice(i, 2)[1] ?? '') }
  const errorsFor = take('--errors')
  return {
    errorsFor,
    asJson: args.includes('--json'),
    asAgent: args.includes('--agent'),
    days: clampDays(args.find(a => /^\d+$/.test(a)) ?? 30),
  }
}
