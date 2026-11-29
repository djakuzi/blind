import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runNpm, runCapacitor } from './npm.js';
import { printLine } from './terminal.js';

const NATIVE_VERSION_SETTINGS = {
  android: {
    path: 'android/app/build.gradle',
    pattern: /^([ \t]*versionName[ \t]+)"[^"\r\n]+"([ \t]*)(?=\r?$)/gm,
    replacement: (version, prefix, suffix) => `${prefix}"${version}"${suffix}`,
    count: 1,
  },
  ios: {
    path: 'ios/App/App.xcodeproj/project.pbxproj',
    pattern: /^([ \t]*MARKETING_VERSION[ \t]*=[ \t]*)[^;\s]+([ \t]*;)/gm,
    replacement: (version, prefix, suffix) => `${prefix}${version}${suffix}`,
    count: 2,
  },
};

export function updateNativeVersion(content, platform, version) {
  if (typeof version !== 'string' || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)) {
    throw new Error('Mobile application version must have the form major.minor.patch');
  }

  const settings = NATIVE_VERSION_SETTINGS[platform];
  if (!Object.hasOwn(NATIVE_VERSION_SETTINGS, platform)) throw new Error(`Unsupported mobile platform: ${platform}`);

  if ([...content.matchAll(settings.pattern)].length !== settings.count) {
    throw new Error(`Unexpected version settings in ${settings.path}`);
  }

  return content.replace(settings.pattern, (_, prefix, suffix) => settings.replacement(version, prefix, suffix));
}

export async function buildMobile(context, platform, mode) {
  if (context.signal.aborted) return 130;

  const { version } = JSON.parse(await readFile(join(context.root, 'package.json'), 'utf8'));
  const settings = NATIVE_VERSION_SETTINGS[platform];
  if (!Object.hasOwn(NATIVE_VERSION_SETTINGS, platform)) throw new Error(`Unsupported mobile platform: ${platform}`);

  const path = join(context.root, settings.path);
  const content = await readFile(path, 'utf8');
  const updated = updateNativeVersion(content, platform, version);

  printLine(`Building Web assets (${mode})...`);
  const result = await runNpm(context, `web:build:${mode}`);
  if (result !== 0) return result;
  if (context.signal.aborted) return 130;

  // Read again so edits to native settings during the build are not overwritten.
  const current = await readFile(path, 'utf8');
  const next = current === content ? updated : updateNativeVersion(current, platform, version);
  if (next !== current) await writeFile(path, next, 'utf8');

  printLine(`Native application version (${platform}): ${version}`);
  return runCapacitor(context, 'sync', platform);
}
