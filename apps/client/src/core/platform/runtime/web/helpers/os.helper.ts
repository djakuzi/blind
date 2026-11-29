import type { tAppOS } from '../../type';

interface iWebNavigator {
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
  userAgentData?: {
    platform?: string;
  };
}

function resolveOS(value: string): tAppOS {
  if (/iphone|ipad|ipod|\bios\b/i.test(value)) return 'ios';
  if (/android/i.test(value)) return 'android';
  if (/\bcros\b|chrome\s?os/i.test(value)) return 'chromeos';
  if (/windows|^win(?:32|64|16)?$/i.test(value)) return 'windows';
  if (/macintosh|mac os|macos|^mac(?:intel|ppc|68k)?$/i.test(value)) return 'macos';
  if (/linux/i.test(value)) return 'linux';

  return 'unknown';
}

function getWebOS(browser: iWebNavigator = typeof navigator === 'undefined' ? {} : navigator): tAppOS {
  const hintedOS = resolveOS(browser.userAgentData?.platform ?? '');
  const userAgentOS = resolveOS(browser.userAgent ?? '');
  const platformOS = resolveOS(browser.platform ?? '');
  const isMac = hintedOS === 'macos' || (hintedOS === 'unknown' && (userAgentOS === 'macos' || platformOS === 'macos'));

  // iPadOS can expose a desktop Safari user agent and MacIntel platform.
  if (isMac && (browser.maxTouchPoints ?? 0) > 1) return 'ios';

  if (hintedOS !== 'unknown') return hintedOS;
  if (userAgentOS !== 'unknown') return userAgentOS;

  return platformOS;
}

export const HelperOS = {
  getWebOS,
};
