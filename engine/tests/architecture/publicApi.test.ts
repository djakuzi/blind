import * as engine from '@blind/engine';
import * as renderEntry from '@blind/engine/render';
import { assert, test } from 'vitest';
import ts from 'typescript';
import { dependencies, project, localPath } from './graph';

const program = ts.createProgram(project.fileNames, { ...project.options, noEmit: false, declaration: true, emitDeclarationOnly: true });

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

// Проверяет: реэкспорты обоих входов → доступны все публичные типы и нет внутренних.
test('entry points export only the supported types', () => {
  const checker = program.getTypeChecker();

  const checkEntry = (path: string, values: object, types: string[][]) => {
    const source = program.getSourceFile(path)!;
    const symbol = checker.getSymbolAtLocation(source)!;
    // export type * может поднять имена функций, которых нет в Object.keys и среди обычных типов.
    const names = checker.getExportsOfModule(symbol).map((item) => item.name);
    assert.sameMembers(names, [...Object.keys(values), ...types.flat()], path);
  };

  checkEntry('src/index.ts', engine, [
    ['iVector2', 'iVector3'],
    ['iComponent', 'iComponentKey', 'tEntityId', 'iQuery', 'iSystemContext', 'tSystem', 'iWorld'],
    ['tLoopState', 'iLoop', 'iLoopOptions', 'tLoopTick'],
    ['iSphere', 'iBox', 'iSegment'],
    ['iBody', 'tBodyType', 'tBodyResponse', 'iCollider', 'iCollisionFilter', 'tColliderMode', 'tColliderShape'],
    ['iContact', 'iSweep', 'iSweepContact'],
    ['iSimulation', 'iContactPair', 'iCollisionEvent'],
  ]);
  checkEntry('src/render/index.ts', renderEntry, [
    ['iBoxGeometry', 'iSphereGeometry', 'iPlaneGeometry', 'tRenderGeometry'],
    ['iBoxGeometryOptions', 'iSphereGeometryOptions', 'iPlaneGeometryOptions'],
    ['iBasicMaterial', 'iBasicMaterialOptions', 'tRenderMaterial'],
    ['iMesh', 'iMeshOptions', 'tRenderObject'],
    ['iScene'],
    ['iPerspectiveCamera', 'iPerspectiveCameraOptions', 'iOrthographicCamera', 'iOrthographicCameraOptions', 'tRenderCamera'],
    ['iRenderer', 'iRendererOptions', 'iRenderFrame'],
  ]);
});

// Проверяет: обход деклараций от обоих публичных входов → типы сторонних пакетов не выходят в API.
test('published declarations stay inside Engine', () => {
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
