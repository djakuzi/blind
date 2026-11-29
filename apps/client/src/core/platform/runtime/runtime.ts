import { HelperOS as HelperDesktopOS } from './desktop/helpers/os.helper';
import { HelperRuntime as HelperDesktopRuntime } from './desktop/helpers/runtime.helper';
import { HelperOS as HelperMobileOS } from './mobile/helpers/os.helper';
import { HelperRuntime as HelperMobileRuntime } from './mobile/helpers/runtime.helper';
import { HelperDevice } from './shared/helpers/device.helper';
import type { iAppEnvironment, tAppDevice, tAppOS, tAppPlatform, tAppRuntime } from './type';
import { HelperOS as HelperWebOS } from './web/helpers/os.helper';

export function getRuntime(): tAppRuntime {
  if (HelperDesktopRuntime.isDesktopRuntime()) {
    return 'desktop';
  }

  if (HelperMobileRuntime.isMobileRuntime()) {
    return 'mobile';
  }

  return 'web';
}

function resolveOS(runtime: tAppRuntime): tAppOS {
  if (runtime === 'desktop') return HelperDesktopOS.getDesktopOS();
  if (runtime === 'mobile') return HelperMobileOS.getMobileOS();

  return HelperWebOS.getWebOS();
}

export function getOS(): tAppOS {
  return resolveOS(getRuntime());
}

export function getEnvironment(): iAppEnvironment {
  const runtime = getRuntime();
  const os = resolveOS(runtime);

  return {
    runtime,
    os,
    device: HelperDevice.getDeviceType(runtime, os),
  };
}

export function getDeviceType(): tAppDevice {
  return getEnvironment().device;
}

/** @deprecated Use getRuntime() or getOS() instead. */
export function getPlatform(): tAppPlatform {
  const runtime = getRuntime();

  if (runtime === 'web') return 'web';

  const os = resolveOS(runtime);
  if (os === 'unknown' || os === 'chromeos') {
    throw new Error(`Unsupported native platform: ${os}`);
  }

  return os;
}

export function isWeb() {
  return getRuntime() === 'web';
}

export function isMobile() {
  return getRuntime() === 'mobile';
}

export function isDesktop() {
  return getRuntime() === 'desktop';
}

export function isAndroid() {
  return getOS() === 'android';
}

export function isIOS() {
  return getOS() === 'ios';
}

export function isWindows() {
  return getOS() === 'windows';
}

export function isMacOS() {
  return getOS() === 'macos';
}

export function isLinux() {
  return getOS() === 'linux';
}

export function isChromeOS() {
  return getOS() === 'chromeos';
}

export function isMobileDevice() {
  return getDeviceType() === 'mobile';
}

export function isDesktopDevice() {
  return getDeviceType() === 'desktop';
}
