import { readdir, readFile } from 'node:fs/promises';
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const ROOT = fileURLToPath(new URL('../', import.meta.url));

function owner(root, file) {
  const parts = relative(root, file).split(sep);
  if (parts[0] === 'apps' && parts[1]) return `apps/${parts[1]}`;
  if (parts[0] === 'engine' || parts[0] === 'game') return parts[0];
  return undefined;
}

export function checkImport(root, file, specifier) {
  const from = owner(root, file);
  if (!from) return undefined;

  if (/^@blind\/(engine|game)(\/|$)/.test(specifier)) {
    if (specifier !== '@blind/engine' && specifier !== '@blind/game') {
      return 'Use a declared public package entry point, not internal files.';
    }
    if (from === 'engine' && specifier === '@blind/game') return 'Engine must not depend on Game.';
    return undefined;
  }

  let target;
  if (specifier.startsWith('.') || isAbsolute(specifier)) {
    target = resolve(dirname(file), specifier);
  } else if (from === 'apps/client' && specifier.startsWith('@/')) {
    target = resolve(root, 'apps/client/src', specifier.slice(2));
  } else {
    return undefined;
  }

  const to = owner(root, target);
  if (to && to !== from) {
    return `Cross-boundary import from ${from} to ${to}; use the public package API instead.`;
  }
  return undefined;
}

export function collectImports(filename, source) {
  const imports = [];
  const scripts = filename.endsWith('.vue')
    ? [...source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)].map((match) => ({
        text: match[1],
        offset: match.index + match[0].indexOf('>') + 1,
      }))
    : [{ text: source, offset: 0 }];

  for (const script of scripts) {
    const name = filename.endsWith('.vue') ? `${filename}.ts` : filename;
    const ast = ts.createSourceFile(name, script.text, ts.ScriptTarget.Latest, true);
    function visit(node) {
      let literal;
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
        literal = node.moduleSpecifier;
      } else if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference)) {
        literal = node.moduleReference.expression;
      } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
        literal = node.argument.literal;
      } else if (ts.isCallExpression(node)) {
        const expression = node.expression;
        if (
          expression.kind === ts.SyntaxKind.ImportKeyword ||
          (ts.isIdentifier(expression) && expression.text === 'require') ||
          (ts.isPropertyAccessExpression(expression) &&
            ts.isIdentifier(expression.expression) &&
            expression.expression.text === 'require' &&
            expression.name.text === 'resolve')
        ) {
          literal = node.arguments[0];
        }
      }
      if (literal && ts.isStringLiteralLike(literal)) {
        const position = script.offset + literal.getStart(ast);
        const line = source.slice(0, position).split('\n').length;
        imports.push({ specifier: literal.text, line });
      }
      ts.forEachChild(node, visit);
    }
    visit(ast);
  }
  return imports;
}

async function scan(directory, failures) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  for (const entry of entries) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) {
      await scan(file, failures);
    } else if (entry.isFile() && ['.ts', '.tsx', '.js', '.jsx', '.mts', '.cts', '.mjs', '.cjs', '.vue'].includes(extname(file))) {
      for (const { specifier, line } of collectImports(file, await readFile(file, 'utf8'))) {
        const message = checkImport(ROOT, file, specifier);
        if (message) failures.push(`${relative(ROOT, file)}:${line}: ${specifier}: ${message}`);
      }
    }
  }
}

async function main() {
  const apps = (await readdir(join(ROOT, 'apps'), { withFileTypes: true })).filter((entry) => entry.isDirectory());
  const directories = ['engine/src', 'game/src', ...apps.flatMap((app) => [`apps/${app.name}/src`, `apps/${app.name}/electron`])];
  const failures = [];
  for (const directory of directories) await scan(join(ROOT, directory), failures);
  if (failures.length) {
    console.error(failures.sort().join('\n'));
    process.exitCode = 1;
  } else {
    console.log('Architecture import boundaries are valid.');
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
