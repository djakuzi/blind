import type { iPlatformActionResult, iPlatformSubscription, iPlatformValue } from '../../type';

export type tViewOrientation = 'any' | 'landscape' | 'portrait';
export type tViewFullscreenNavigation = 'auto' | 'hide' | 'show';
export type tViewFullscreenCallback = (isFullscreen: boolean) => void;

export interface iEnterViewFullscreenOptions {
  target?: HTMLElement | null;
  navigation?: tViewFullscreenNavigation;
}

export interface iSetupViewOptions {
  orientation?: tViewOrientation;
  isStatusBarVisible?: boolean;
  isWebViewLimitedByStatusBar?: boolean;
}

export interface iViewSize {
  width: number;
  height: number;
}

export interface iViewAdapter {
  getViewportSize(): iPlatformValue<iViewSize>;
  setOrientation(orientation: tViewOrientation): Promise<iPlatformActionResult>;
  setStatusBarVisible(value: boolean): Promise<iPlatformActionResult>;
  setWebViewLimitedByStatusBar(value: boolean): Promise<iPlatformActionResult>;
  canFullscreen(): boolean;
  isFullscreen(): Promise<iPlatformValue<boolean>>;
  subscribeFullscreen?(callback: tViewFullscreenCallback): iPlatformSubscription | undefined;
  enterFullscreen(options: iEnterViewFullscreenOptions): Promise<iPlatformActionResult>;
  exitFullscreen(): Promise<iPlatformActionResult>;
}
