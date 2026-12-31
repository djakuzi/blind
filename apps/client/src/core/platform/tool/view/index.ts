import { resolveRuntimeAdapter } from '../../adapter';
import { DesktopViewAdapter } from './adapters/desktop.adapter';
import { MobileViewAdapter } from './adapters/mobile.adapter';
import { WebViewAdapter } from './adapters/web.adapter';
import { createViewTool } from './tool';

export type {
  iEnterViewFullscreenOptions,
  iSetupViewOptions,
  iViewAdapter,
  tViewFullscreenCallback,
  tViewFullscreenNavigation,
  tViewOrientation,
} from './type';

const ViewAdapter = resolveRuntimeAdapter({
  web: WebViewAdapter,
  mobile: MobileViewAdapter,
  desktop: DesktopViewAdapter,
});

export const {
  getViewportRatio,
  setupView,
  canFullscreen,
  isFullscreen,
  onFullscreenChange,
  enterFullscreen,
  exitFullscreen,
  toggleFullscreen,
} = createViewTool(ViewAdapter);
