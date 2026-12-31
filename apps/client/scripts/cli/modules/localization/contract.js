import { join, relative } from 'node:path';
import ts from 'typescript';

export function checkLocaleContract(root, dictionaries) {
  const config = ts.getParsedCommandLineOfConfigFile(
    join(root, 'tsconfig.app.json'),
    {},
    {
      ...ts.sys,
      onUnRecoverableConfigFileDiagnostic(error) {
        throw new Error(ts.flattenDiagnosticMessageText(error.messageText, '\n'));
      },
    },
  );
  const host = ts.createCompilerHost(config.options);
  const readSource = host.getSourceFile;
  const sources = new Map();

  // Fresh object literals catch extra keys that assigning imported JSON to Locale would let through.
  for (const [code, locale] of dictionaries) {
    const file = join(root, `locale-${code}.ts`).replaceAll('\\', '/');
    const text = `import type { Locale } from '@/app/shared/types/locale';\n(${JSON.stringify(locale)}) satisfies Locale;`;
    sources.set(file, ts.createSourceFile(file, text, ts.ScriptTarget.Latest));
  }
  host.getSourceFile = (file, ...args) => sources.get(file) ?? readSource(file, ...args);

  const program = ts.createProgram([...sources.keys()], config.options, host);
  return [...config.errors, ...ts.getPreEmitDiagnostics(program)].map(({ file, messageText }) => {
    const label = file ? relative(root, file.fileName) : 'tsconfig.app.json';
    const path = label.replace(/^locale-(.+)\.ts$/, '$1.json');
    return `${path}: ${ts.flattenDiagnosticMessageText(messageText, ' ')}`;
  });
}
