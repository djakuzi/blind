# 3. Запускаем время

Тик — один шаг расчёта. При частоте 60 Гц каждый шаг длится `1 / 60` секунды. Запустим три шага за одно обновление и ещё один вручную.

## Файл clock.ts

```ts
import { loop } from '@blind/engine';
import type { iWorld } from '@blind/engine';

export function createClock(world: iWorld, afterTick: (tick: number) => void) {
  return loop.createLoop({
    tickRate: 60,
    onTick: (seconds, tick) => {
      world.runSystems(seconds);
      afterTick(tick);
    },
  });
}
```

Система — функция, которая обрабатывает данные мира. Внутри `onTick` вызов `world.runSystems(seconds)` запускает все добавленные системы по порядку. Затем `afterTick` получает номер текущего тика и может прочитать результат.

## Файл main.ts

```ts
import { createClock } from './clock';
import { createBallWorld } from './world';

const { world, position } = createBallWorld();
const clock = createClock(world, (tick) => {
  console.log(tick, position.x);
});

clock.start();
clock.update(1 / 20);
clock.pause();
clock.step();
clock.dispose();
```

В консоли четыре строки. В первом столбце номера от 1 до 4, во втором везде ноль. Пока у мира нет системы, которая меняла бы координаты.

- `start()` разрешает циклу принимать время. Таймер приложения остаётся снаружи.
- `update(1 / 20)` передаёт 0,05 секунды. В этот интервал помещается три шага по `1 / 60`.
- `pause()` приостанавливает автоматические шаги. `step()` выполняет ровно один шаг и оставляет цикл на паузе.
- `dispose()` завершает работу. Для нового опыта создайте новый экземпляр.

Попробуйте заменить `clock.update(1 / 20)` двумя вызовами `clock.update(1 / 120)`. Первый накопит половину шага, второй вызовет первый тик. После ручного шага в консоли будет две строки. Правила накопления времени описаны в [Loop](../../systems/sections/loop.md#контракты).
