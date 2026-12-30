import { relative, resolve, sep } from 'node:path';
import ts from 'typescript';

const root = process.cwd();
const config = ts.readConfigFile('tsconfig.json', ts.sys.readFile);
if (config.error) throw new Error(String(config.error.messageText));
export const project = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
export const localPath = (file: string) => relative(resolve(root, 'src'), file).split(sep).join('/');
const cache = ts.createModuleResolutionCache(root, (name) => name, project.options);

export const dependencies = (file: string, source: string) => {
  const from = localPath(file);
  const names = new Set(ts.preProcessFile(source, true, true).importedFiles.map((item) => item.fileName));
  return [...names].map((specifier) => {
    const target = ts.resolveModuleName(specifier, file, project.options, ts.sys, cache).resolvedModule;
    if (!target) throw new Error(from + ' cannot resolve ' + specifier);
    return { from, specifier, to: localPath(target.resolvedFileName) };
  });
};

export const graph = new Map(project.fileNames.map((file) => [localPath(file), dependencies(file, ts.sys.readFile(file)!)]));
export const edges = [...graph.values()].flat();
