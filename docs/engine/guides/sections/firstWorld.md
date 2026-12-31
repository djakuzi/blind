# 2. Создаём мир и шар

В ECS у каждого объекта есть номер в мире — ID сущности. К этому номеру можно привязать данные, например координаты и скорость. Каждый такой набор данных называют компонентом. Создадим сущность для шара и зададим ей положение.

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

| В консоли | Что это значит |
|---|---|
| `1 0` | Первой сущности достался ID 1. Её координата X равна нулю |
| `true` | ECS хранит ссылку на тот же вектор `position`. Когда физика сдвинет шар, изменится `position.x` |
| `false` | Ключ скорости зарегистрирован, но у шара ещё нет значения скорости |

Для каждого тела создавайте отдельный вектор. Если передать двум телам один объект `position`, изменение координат одного затронет оба.

Обратите внимание, откуда взялись названия компонентов. Physics определяет смысл `Body` и `Position`. ECS умеет одинаково хранить эти ключи и [компоненты, которые вы определите сами](../../systems/sections/ecs.md#использование).
