import type { iPlatformActionResult, iPlatformSubscription, iPlatformValue } from '../../type';

export interface iAudioResource {
  id: string;
  volume?: number;
}

export interface iAudioPreloadResource extends iAudioResource {
  src: string;
  channels?: number;
}

export interface iAudioPlayOptions {
  volume?: number;
  time?: number;
  delay?: number;
}

export interface iAudioLoopOptions {
  volume?: number;
}

export interface iAudioLoopVolumeOptions {
  volume: number;
  duration?: number;
}

export type tAudioCompleteCallback = (assetId: string) => void;

export interface iAudioOutput {
  outputDevice: string | null;
  outputRoute: 'default' | 'selected' | 'none' | 'speaker' | 'earpiece' | 'external' | null;
}

export type tAudioOutputCallback = (output: iAudioOutput) => void;

export interface iAudioAdapter {
  getOutputLatency(): Promise<iPlatformValue<number | null>>;
  subscribeOutput(callback: tAudioOutputCallback): iPlatformSubscription;
  activate(): Promise<iPlatformActionResult>;
  preloadResource(audio: iAudioPreloadResource): Promise<void>;
  playResource(audio: iAudioResource, options: iAudioPlayOptions, diagnostics?: iAudioOutput): Promise<void>;
  startLoop(audio: iAudioResource, options: iAudioLoopOptions, diagnostics?: iAudioOutput): Promise<void>;
  setLoopVolume(audio: iAudioResource, options: iAudioLoopVolumeOptions): Promise<void>;
  stopResource(assetId: string): Promise<void>;
  subscribeComplete(callback: tAudioCompleteCallback): Promise<iPlatformSubscription>;
  destroy(): Promise<void>;
}
