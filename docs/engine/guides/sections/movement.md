# 4. Задаём скорость

Скорость 60 единиц в секунду при частоте 60 Гц даёт одну единицу за тик. Проверим результат без препятствий.

## Файл main.ts

```ts
import { math, physics } from '@blind/engine';
import { createClock } from './clock';
import { createBallWorld } from './world';

const { world, ball, position } = createBallWorld();
const velocity = math.Vector3.create(60, 0, 0);

world.setComponent(ball, physics.components.Velocity, velocity);
world.addSystem(physics.motion.freeMotionSystem);

const clock = createClock(world, (tick) => {
  console.log(tick, position.x);
});

clock.start();
clock.update(1 / 20);
clock.dispose();
```

В консоли координата X последовательно принимает значения 1, 2, 3. Система `freeMotionSystem` выбирает подвижные тела с позицией и скоростью. Ускорения у шара нет, поэтому каждый шаг прибавляет к X одно и то же расстояние.

## Три коротких опыта

Меняйте по одному условию за раз и обновляйте страницу.

| Изменение | X после трёх тиков | Почему |
|---|---|---|
| Поставить скорость `(-60, 0, 0)` | −3 | Знак определяет направление вдоль оси |
| Убрать строку `world.addSystem(...)` | 0 | Скорость хранится в мире, но применять её некому |
| Указать `static` в `world.ts` | 0 | Статическое тело сохраняет положение |

Верните `kinematic` в `world.ts`. В следующем уроке заменим свободное движение полноценной симуляцией. Она уже включает расчёт перемещения.
