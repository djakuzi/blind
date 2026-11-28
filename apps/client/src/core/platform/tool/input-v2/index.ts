import { resolveRuntimeAdapter } from '../../adapter';
import { BrowserInputV2Adapter } from './adapters/browser.adapter';
import { createInputV2Tool } from './tool';

export type { iInputV2Adapter, iInputV2Capabilities } from './type';

const InputAdapter = resolveRuntimeAdapter({
  web: BrowserInputV2Adapter,
  mobile: BrowserInputV2Adapter,
  desktop: BrowserInputV2Adapter,
});

export const ToolInputV2 = createInputV2Tool(InputAdapter);
