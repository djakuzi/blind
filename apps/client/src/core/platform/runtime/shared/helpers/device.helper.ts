import type { tAppDevice, tAppOS, tAppRuntime } from '../../type';

function getDeviceType(runtime: tAppRuntime, os: tAppOS): tAppDevice {
  if (runtime === 'mobile') return 'mobile';
  if (runtime === 'desktop') return 'desktop';

  switch (os) {
    case 'ios':
    case 'android':
      return 'mobile';
    case 'windows':
    case 'macos':
    case 'linux':
    case 'chromeos':
      return 'desktop';
    default:
      return 'unknown';
  }
}

export const HelperDevice = {
  getDeviceType,
};
