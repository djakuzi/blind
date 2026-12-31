# 6. Рисуем сцену

Создадим два видимых объекта по размерам из предыдущего урока. Для расчёта столкновения у стены заданы минимальная и максимальная точки. Для изображения вычтем одну из другой и получим ширину 1, высоту 2 и глубину 2.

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

Камера смотрит вдоль оси Z. В ортографической проекции размер на экране не зависит от расстояния до камеры. У материала `Basic` цвет одинаковый по всей поверхности. Поэтому шар выглядит как круг, а стена как прямоугольник.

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

При открытии страницы появится голубой шар слева и оранжевая стена справа. Между ними останется зазор в полтора диаметра шара. Мы вывели начальное состояние, пока время стоит.

`Mesh.create` копирует координаты. Функция `draw` передаёт новое описание шара с прежним ID и полный список объектов, включая стену. Это позволяет обновить положение без повторного создания камеры и рендерера. При уходе со страницы `dispose` освобождает графические ресурсы.
