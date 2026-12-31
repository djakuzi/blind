# 2. Создаём мир и шар

Мир (World) хранит сущности. Сущность (Entity) — это номер внутри мира. Чтобы номер стал шаром с координатами, добавим ему компоненты.

## Файл world.ts

```ts
import { ecs, math, physics } from '@blind/engine';

export function createBallWorld() {
  const world = ecs.createWorld();
  const { Body, Position, Velocity, Collider } = physics.components;

  for (const key of [Body, Position, Velocity, Collider]) {
    world.registerComponent(key);
  }

  const ball = world.createEntity();
  const position = math.Vector3.create();

  world.setComponent(ball, Body, { type: 'kinematic' });
  world.setComponent(ball, Position, position);

  return { world, ball, position };
}
```

`world.registerComponent` разрешает использовать ключ в этом мире. `world.setComponent` записывает значение для конкретной сущности. Мы зарегистрировали четыре ключа, но пока положили в мир только два значения.

| Ключ | Зачем нужен | Что есть сейчас |
|---|---|---|
| `Body` | Определяет, может ли тело двигаться | `kinematic` |
| `Position` | Задаёт координаты центра | Начало координат |
| `Velocity` | Задаёт скорость | Добавим в уроке 4 |
| `Collider` | Задаёт форму для столкновений | Добавим в уроке 5 |

## Файл main.ts

```ts
import { physics } from '@blind/engine';
import { createBallWorld } from './world';

const { world, ball, position } = createBallWorld();
const { Position, Velocity } = physics.components;

console.log(ball, position.x);
console.log(world.getComponent(ball, Position) === position);
console.log(world.hasComponent(ball, Velocity));
```

В консоли появятся ID шара и нулевая координата, затем `true` и `false`. ECS хранит ссылку на вектор `position`. Когда система обновит этот вектор, новое значение можно будет прочитать через `position.x`. Для следующего тела создавайте свой вектор.

Обратите внимание, откуда взялись названия компонентов. Physics определяет смысл `Body` и `Position`. ECS умеет одинаково хранить эти ключи и [компоненты, которые вы определите сами](../../systems/sections/ecs.md#использование).
