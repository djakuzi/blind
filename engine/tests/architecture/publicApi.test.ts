import * as engine from '@blind/engine';
import * as renderEntry from '@blind/engine/render';
import { assert, test } from 'vitest';
import ts from 'typescript';
import { dependencies, project, localPath } from './graph';

// Проверяет: публичный вход пакета → доступны только согласованные подсистемы и операции Physics.
test('package exports only supported entry points', () => {
  assert.sameMembers(Object.keys(engine), ['math', 'ecs', 'loop', 'physics']);
  assert.sameMembers(Object.keys(engine.physics), ['components', 'geometry', 'motion', 'collision', 'simulation']);
  assert.sameMembers(Object.keys(engine.physics.collision), ['bounds', 'broadPhase', 'filtering', 'narrowPhase', 'ccd']);
});

// Проверяет: отдельный вход Render → доступны описания, сцена, камеры и создание рендерера.
test('render entry exposes descriptions, scene, cameras and renderer creation', () => {
  assert.sameMembers(Object.keys(renderEntry), ['render']);
  assert.sameMembers(Object.keys(renderEntry.render), ['geometry', 'materials', 'objects', 'scene', 'camera', 'create']);
  assert.isFunction(renderEntry.render.create);
  assert.sameMembers(Object.keys(renderEntry.render.geometry), ['Box', 'Sphere', 'Plane']);
  assert.sameMembers(Object.keys(renderEntry.render.materials), ['Basic']);
  assert.sameMembers(Object.keys(renderEntry.render.materials.Basic), ['create']);
  assert.sameMembers(Object.keys(renderEntry.render.objects), ['Mesh']);
  assert.sameMembers(Object.keys(renderEntry.render.objects.Mesh), ['create']);
  assert.sameMembers(Object.keys(renderEntry.render.scene), ['create']);
  assert.sameMembers(Object.keys(renderEntry.render.camera), ['Perspective', 'Orthographic']);
  assert.sameMembers(Object.keys(renderEntry.render.camera.Perspective), ['create']);
  assert.sameMembers(Object.keys(renderEntry.render.camera.Orthographic), ['create']);
});

// Проверяет: обход деклараций от обоих публичных входов → типы сторонних пакетов не выходят в API.
test('published declarations stay inside Engine', () => {
  const program = ts.createProgram(project.fileNames, { ...project.options, noEmit: false, declaration: true, emitDeclarationOnly: true });
  const declarations = new Map<string, string[]>();
  const emitted = program.emit(undefined, (name, code) => {
    const file = name.replace(/\.d\.ts$/, '.ts');
    const key = localPath(file);
    declarations.set(
      key,
      dependencies(file, code).map((edge) => edge.to),
    );
  });
  assert.isFalse(emitted.emitSkipped);
  const pending = new Set(['index.ts', 'render/index.ts']);
  for (const file of pending) {
    const imports = declarations.get(file);
    assert.isDefined(imports, 'Missing declaration for ' + file);
    for (const target of imports) {
      assert.isFalse(target.startsWith('../'), file + ' exposes ' + target);
      pending.add(target);
    }
  }
});
