// Which plugin registered which tool. dsh's tool registry doesn't record the
// owner, so we wrap `tools.register` and read the call stack: the first frame
// outside dsh's registry plumbing is the registering plugin's code, and its
// nearest package.json names the plugin. `@deepseek-ai/*` = dsh core (built-in).
// The map is saved to $DSH_HOME/deep-toolbox/owners.json so the CLI (another
// process) sees it too.
//
// ponytail: only registrations after deep-toolbox loads are seen. Global tools
// registered at boot before us stay "built-in"; per-agent tools (the common
// case) are always caught.

export { readOwners } from './file.ts'
export { trackOwners } from './track-owners.ts'
