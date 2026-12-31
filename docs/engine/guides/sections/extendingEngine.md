# 8. Добавляем поведение и расширяем Engine

Добавьте шару счётчик новых контактов. Одно касание стены должно увеличить счётчик ровно один раз, даже если шар остаётся у стены несколько тиков.

## Компонент и система

Замените `main.ts` целиком. Создайте ключ `TouchCount` и запишите начальное значение для шара. Добавьте систему, которая обрабатывает `enter`. Шар может оказаться первым или вторым участником пары, поэтому проверяем оба ID.

```ts
import { ecs } from '@blind/engine';
import { play } from './play';
import { createSimulation } from './simulation';

const TouchCount = ecs.defineComponent<{ value: number }>('example.touchCount');
const canvas = document.querySelector('canvas')!;

window.addEventListener('pageshow', () => {
  const state = createSimulation(1);
  const { world, ball, simulation } = state;

  world.registerComponent(TouchCount);
  world.setComponent(ball, TouchCount, { value: 0 });

  world.addSystem((context) => {
    const counter = context.getComponent(ball, TouchCount);

    if (!counter) return;

    for (const event of simulation.getEvents()) {
      if (event.type !== 'enter') continue;

      if (event.entityA !== ball && event.entityB !== ball) continue;

      counter.value += 1;
      console.log('Касаний', counter.value);
    }
  });

  play(canvas, state);
});
```

Сначала вы увидите `Касаний 1`, затем `Касание 90` с координатой шара. Система подсчёта идёт после физики и видит события текущего тика. Функция `play` может прочитать те же события ещё раз.

**Проверка долгого контакта.** В `play.ts` замените `if (!arrived)` на `if (!arrived || clock.getTick() < 120)`. Пример продолжит расчёт до 120-го тика. На следующих шагах приходит `stay`, а счётчик по-прежнему выводится один раз.

## Где должна жить новая возможность

| Задача | Владелец |
|---|---|
| Посчитать касания конкретного шара | Код примера. В игре правило подсчёта очков принадлежит Game |
| Изменить цвет шара при касании | Код, который готовит описание объекта для Render |
| Поддержать ещё одну форму для отрисовки | Render Geometry и создание графического ресурса |
| Научить физический мир сталкивать тела новой формы | Physics Geometry, Collider и механизмы проверки столкновений |

## Как добавить новую форму в движок

Сейчас `render.geometry` поддерживает Box, Sphere и Plane. Допустим, для нескольких сцен понадобился цилиндр. Это пример плана разработки. Для запуска счётчика выполнять его не нужно.

1. Определите, как задавать радиус и высоту, где находится центр и какие размеры допустимы. Зафиксируйте ожидаемые результаты и ошибки в тестах Geometry.
2. Добавьте фабрику и локальные типы в `engine/src/render/geometry/primitives/cylinder/` по образцу соседних форм. Подключите фабрику в `geometry.ts`, а типы и новый вариант `tRenderGeometry` в `geometry.types.ts`.
3. Поддержите проверку описания в `operations/resolveGeometry.ts`. При загрузке из JSON неверные размеры должны отклоняться так же, как при прямом вызове фабрики.
4. В `renderer/resources/` добавьте создание графического ресурса и ключ со всеми параметрами формы. Проверьте два цилиндра одинакового радиуса с разной высотой.
5. Сверьте [состав публичного API](../../architecture/rules/publicApiRules.md) и ожидания в `engine/tests/architecture/publicApi.test.ts`. Добавьте проверки повторного использования и освобождения ресурса. Обновите справочник Render вместе с новым контрактом.

Проверки выполняются из `engine/`.

```sh
npm run engine:test:render:geometry
npm run engine:test:render:renderer
npm run engine:test:architecture
npm run verify
```

После такого изменения цилиндр можно будет нарисовать. Для столкновений по форме цилиндра понадобится отдельная [поддержка в Physics](../../systems/sections/physics.md#расширение). Если для игры подходит существующая сфера или коробка, её можно оставить коллайдером.
