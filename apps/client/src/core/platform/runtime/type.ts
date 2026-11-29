export type tAppRuntime = 'web' | 'mobile' | 'desktop';

export type tAppOS = 'windows' | 'macos' | 'linux' | 'android' | 'ios' | 'chromeos' | 'unknown';

export type tAppDevice = 'desktop' | 'mobile' | 'unknown';

export interface iAppEnvironment {
  runtime: tAppRuntime;
  os: tAppOS;
  device: tAppDevice;
}

export type tMobileAppOS = Extract<tAppOS, 'android' | 'ios'>;

/** @deprecated Use tAppOS for operating systems and tAppRuntime for runtime. */
export type tAppPlatform = 'web' | Exclude<tAppOS, 'chromeos' | 'unknown'>;

/** @deprecated Use tMobileAppOS. */
export type tMobileAppPlatform = tMobileAppOS;
