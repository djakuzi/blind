import type { iInputV2Adapter } from './type';

export function createInputV2Tool(adapter: iInputV2Adapter) {
  return {
    getCapabilities: adapter.getCapabilities,
  };
}
