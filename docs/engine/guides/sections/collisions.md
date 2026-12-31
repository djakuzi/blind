# 5. Ставим стену

Оставим шарику скорость 60 единиц в секунду и поставим на его пути стену. За три тика центр должен дойти до X = 1,5 и остановиться.

## Файл simulation.ts

Возьмём мир из второго урока. Здесь мы подключим только `simulation.system`. Старый вызов `world.addSystem(physics.motion.freeMotionSystem)` останется в прошлом варианте `main.ts`.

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

`Collider` задаёт форму относительно позиции своего тела. Центр стены находится на X = 2,5. Её левая грань на пол-единицы левее, на X = 2. Отнимем ещё радиус шара 0,5 и получим точку остановки его центра.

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

| Тик | X | События за тик | Активные пары в конце |
|---|---|---|---|
| 1 | 1 | Нет | 0 |
| 2 | 1,5 | `enter` | 1 |
| 3 | 1,5 | `stay` | 1 |

Движок определил касание между началом и концом второго шага. Если начать читать события после `clock.update`, первое касание уже сменится на `stay`.

## Превращаем стену в датчик

Поменяйте `mode` у стены на `sensor`. Шар пройдёт сквозь неё. Теперь вызовите `createSimulation(300)`. За первый тик шар перелетит с X = 0 на X = 5. На обоих концах шага он вне датчика, но в консоли появится `hit`, а число активных пар останется нулевым.

Так работает непрерывная проверка столкновений (CCD). Она учитывает путь внутри тика. Подробнее о [видах событий](../../systems/sections/physics.md#события) и повторных контактах читайте в справочнике. Перед следующим уроком верните стене `solid`.
