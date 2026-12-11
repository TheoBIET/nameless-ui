// Public surface for the CLI, the MCP server and the site: types and pure helpers only (no filesystem access).
export type {
  ComponentMeta,
  RegistryFile,
  RegistryFileType,
  RegistryIndex,
  RegistryIndexComponent,
  RegistryItem,
  RegistryItemType,
} from './types.ts';
export { itemFileName, resolveClosure } from './closure.ts';
export { searchComponents } from './search.ts';
