# 5. Ставим стену

Без препятствий за три тика шар доходил до X = 3. Теперь поставьте на пути стену. Шар остановится на втором тике, когда его центр дойдёт до X = 1,5.

## Файл simulation.ts

Создайте файл рядом с `world.ts`. Зарегистрируйте только `simulation.system`. Эта система сама перемещает тела и проверяет столкновения.

```ts
import { math, physics } from '@blind/engine';
import { createBallWorld } from './world';

export function createSimulation(speed = 60) {
  const { world, ball, position } = createBallWorld();
  const { Body, Position, Velocity, Collider } = physics.components;
  const vector = math.Vector3.create;

  world.setComponent(ball, Velocity, vector(speed, 0, 0));
  world.setComponent(ball, Collider, {
    mode: 'solid',
    shape: {
      type: 'sphere',
      geometry: physics.geometry.Sphere.create(vector(), 0.5),
    },
  });

  const wall = world.createEntity();
  const wallPosition = vector(2.5, 0, 0);

  world.setComponent(wall, Body, { type: 'static' });
  world.setComponent(wall, Position, wallPosition);
  world.setComponent(wall, Collider, {
    mode: 'solid',
    shape: {
      type: 'box',
      geometry: physics.geometry.Box.create(vector(-0.5, -1, -1), vector(0.5, 1, 1)),
    },
  });

  const simulation = physics.simulation.create();

  world.addSystem(simulation.system);

  return { world, ball, position, wallPosition, simulation };
}
```

`Collider` задаёт форму относительно позиции тела. `solid` означает, что тело может преградить путь другому телу.

- Центр стены находится на X = 2,5. От него до левой грани 0,5 единицы. Значит, грань находится на X = 2.
- Шар касается стены краем. Его центр остаётся на расстоянии радиуса от грани. Поэтому он остановится на X = 2 − 0,5 = 1,5.

## Файл main.ts

```ts
import { createClock } from './clock';
import { createSimulation } from './simulation';

const { world, position, simulation } = createSimulation();
const clock = createClock(world, (tick) => {
  const events = simulation.getEvents().map((event) => event.type);

  console.log(tick, position.x, events, simulation.getContacts().length);
});

clock.start();
clock.update(1 / 20);
clock.dispose();
```

`getEvents()` показывает, что случилось за шаг. `getContacts()` показывает, какие тела всё ещё касаются друг друга в конце шага.

| Тик | X | События за тик | Активные пары в конце |
|---|---|---|---|
| 1 | 1 | Нет | 0 |
| 2 | 1,5 | `enter` | 1 |
| 3 | 1,5 | `stay` | 1 |

Движок определил касание между началом и концом второго шага. Если начать читать события после `clock.update`, первое касание уже сменится на `stay`.

## Превращаем стену в датчик

1. В `simulation.ts` замените `mode: 'solid'` на `mode: 'sensor'` только у стены. Теперь она регистрирует проход шара и пропускает его дальше.
2. В `main.ts` замените `createSimulation()` на `createSimulation(300)` и обновите страницу.
3. Проверьте первую строку консоли. Шар прошёл с X = 0 до X = 5. На обоих концах шага он вне датчика. Событие `hit` означает, что внутри шага было касание. В конце активных пар осталось ноль.

Так работает непрерывная проверка столкновений (CCD). Она учитывает весь путь внутри тика. В справочнике есть [таблица событий](../../systems/sections/physics.md#события).

**Перед следующим уроком верните стене `mode: 'solid'`.** Иначе в седьмом уроке шар уйдёт за стену.
