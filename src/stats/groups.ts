/** `built-in`, `mcp:<server>` or `plugin:<package>` for a tool name. */
export const groupOf = (name: string, owners: Record<string, string> = {}): string =>
  name.startsWith('mcp__') ? `mcp:${name.split('__')[1]}` : owners[name] ? `plugin:${owners[name]}` : 'built-in'

/** Human label of a group, used in the startup chart and the agent summary. */
export const sourceLabel = (group: string): string =>
  group === 'built-in' ? 'Built-in tools' : group.startsWith('mcp:') ? `MCP: ${group.slice(4)}` : `Plugin: ${group.slice(7)}`
