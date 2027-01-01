// deep-toolbox CLI: the same report in a terminal (or for an agent via bash).
//   deep-toolbox [days=30] [--errors <tool>] [--json] [--agent]
import { parseArgs } from './cli/args.ts'
import { printErrors, printTable } from './cli/print-table.ts'
import { agentSummary, collect } from './stats/index.ts'

const { days, errorsFor, asJson, asAgent } = parseArgs(process.argv.slice(2))
const report = collect(days)

if (errorsFor !== null) printErrors(report, errorsFor)
else if (asAgent) console.log(agentSummary(report))
else if (asJson) console.log(JSON.stringify(report, null, 1))
else printTable(report, days)
