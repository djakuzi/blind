import type { iInputAdapter } from './type';

export function createInputTool(adapter: iInputAdapter) {
  return {
    getCapabilities: adapter.getCapabilities,
  };
}
