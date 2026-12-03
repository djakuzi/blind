import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const repositoryRoot = resolve(__dirname, '../../../..');

function readApplicationVersion(application: string): string {
  const path = resolve(repositoryRoot, 'apps', application, 'package.json');
  const manifest = JSON.parse(readFileSync(path, 'utf8')) as { version?: unknown };

  if (typeof manifest.version !== 'string' || !manifest.version.trim()) {
    throw new Error(`Missing application version in ${path}`);
  }

  return manifest.version;
}

// Register each documented application with its own version source.
export const applicationVersions: Readonly<Record<string, string>> = {
  client: readApplicationVersion('client'),
};
