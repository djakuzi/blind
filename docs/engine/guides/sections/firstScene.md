# 6. Рисуем сцену

Покажите на экране шар и стену в исходных положениях. У физической стены заданы две противоположные вершины. Разность их координат даёт размеры для Render — ширину 1, высоту 2 и глубину 2.

В `view.ts` форма задаёт размеры, материал задаёт цвет. `Mesh` объединяет их с координатами и ID. Добавьте оба объекта в сцену и выберите камеру.

## Файл view.ts

```ts
import type { iVector3 } from '@blind/engine';
import { render } from '@blind/engine/render';

export function createView(canvas: HTMLCanvasElement, wallPosition: iVector3) {
  const scene = render.scene.create();
  const camera = render.camera.Orthographic.create({
    position: { x: 1.25, y: 0, z: 8 },
    target: { x: 1.25, y: 0, z: 0 },
    viewHeight: 3,
  });

  const ball = render.objects.Mesh.create({
    id: 1,
    geometry: render.geometry.Sphere.create({ radius: 0.5 }),
    material: render.materials.Basic.create({ color: '#40caff' }),
  });

  const wall = render.objects.Mesh.create({
    id: 2,
    geometry: render.geometry.Box.create({ width: 1, height: 2, depth: 2 }),
    material: render.materials.Basic.create({ color: '#ff943e' }),
    position: wallPosition,
  });

  scene.add(ball);
  scene.add(wall);

  const renderer = render.create({ canvas });

  function draw(position: iVector3) {
    scene.update(render.objects.Mesh.create({ ...ball, position }));
    renderer.render({ camera, objects: scene.getObjects() });
  }

  return { draw, dispose: renderer.dispose };
}
```

Камера смотрит со стороны положительной оси Z. Она ортографическая, поэтому дальние объекты сохраняют размер на экране. Материал `Basic` окрашивает всю поверхность одинаково. Шар выглядит как круг, стена — как прямоугольник.

Числа 1 и 2 здесь обозначают объекты сцены. Мы выбрали их сами. Render не обращается к миру ECS по этим номерам.

## Файл main.ts

```ts
import { createSimulation } from './simulation';
import { createView } from './view';

const canvas = document.querySelector('canvas')!;

window.addEventListener('pageshow', () => {
  const { position, wallPosition } = createSimulation();
  const view = createView(canvas, wallPosition);

  view.draw(position);
  window.addEventListener('pagehide', view.dispose, { once: true });
});
```

При открытии страницы (`pageshow`) слева появится голубой шар, справа — оранжевая стена. Между ними останется зазор в полтора диаметра шара. Шар пока стоит, потому что мы ещё не запустили часы.

`Mesh.create` копирует координаты. При каждом вызове `draw` мы обновляем описание шара с прежним ID и передаём полный список объектов, включая стену. Камеру и рендерер создаём один раз. При уходе со страницы (`pagehide`) вызов `dispose` освобождает графические ресурсы.
