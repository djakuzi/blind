import { resolveRuntimeAdapter } from '../../adapter';
import { BrowserInputAdapter } from './adapters/browser.adapter';
import { createInputTool } from './tool';

export type { iInputAdapter, iInputCapabilities } from './type';

const InputAdapter = resolveRuntimeAdapter({
  web: BrowserInputAdapter,
  mobile: BrowserInputAdapter,
  desktop: BrowserInputAdapter,
});

export const { getCapabilities } = createInputTool(InputAdapter);
