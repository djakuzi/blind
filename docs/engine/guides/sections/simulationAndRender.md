# 7. От симуляции к кадру

Уменьшите скорость до одной единицы в секунду. Теперь движение до стены займёт полторы секунды игрового времени, или 90 тиков.

В `play.ts` функция `requestAnimationFrame` просит браузер вызвать `frame` перед следующим кадром. Каждый раз `frame` передаёт прошедшее время в Loop и рисует результат. После первого касания новые кадры уже не нужны.

## Файл play.ts

```ts
import { createClock } from './clock';
import type { createSimulation } from './simulation';
import { createView } from './view';

export function play(canvas: HTMLCanvasElement, state: ReturnType<typeof createSimulation>) {
  const { world, position, wallPosition, simulation } = state;
  const view = createView(canvas, wallPosition);
  let arrived = false;

  const clock = createClock(world, (tick) => {
    for (const event of simulation.getEvents()) {
      if (event.type !== 'enter') continue;

      arrived = true;
      console.log('Касание', tick, position.x);
    }
  });

  let previous: number | undefined;
  let frameId: number;

  function frame(now: number) {
    const seconds = previous === undefined ? 0 : (now - previous) / 1000;

    previous = now;
    clock.update(seconds);
    view.draw(position);

    if (!arrived) {
      frameId = requestAnimationFrame(frame);
    }
  }

  clock.start();
  frameId = requestAnimationFrame(frame);

  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(frameId);
    clock.dispose();
    view.dispose();
  }, { once: true });
}
```

`state` — результат вызова `createSimulation` из пятого урока. Запись `ReturnType<typeof createSimulation>` позволяет TypeScript взять тип результата прямо из функции.

## Файл main.ts

```ts
import { play } from './play';
import { createSimulation } from './simulation';

const canvas = document.querySelector('canvas')!;

window.addEventListener('pageshow', () => {
  play(canvas, createSimulation(1));
});
```

Шар должен остановиться вплотную к стене. В консоли появится `Касание 90` и координата X, близкая к 1,5. Значение `1.4999999999999996` возникает из-за округления дробных чисел.

Если шар прошёл сквозь стену, проверьте `mode` у стены в `simulation.ts`. После опыта с датчиком там должно стоять `'solid'`.

## Что происходит за один кадр

| Когда | Что выполняется | Зачем |
|---|---|---|
| Каждый кадр браузера | `clock.update(seconds)` | Время браузера приходит в миллисекундах, Loop принимает секунды |
| Каждый полный тик внутри `update` | `world.runSystems`, затем чтение событий | Можно заметить контакт, который закончился до следующего кадра |
| Один раз после `update` | `view.draw(position)` | Показываем последнее состояние, даже если за кадр прошло несколько тиков |

На первом кадре передаём ноль, чтобы показать начальное положение. При 120 кадрах в секунду на один физический тик обычно приходятся два кадра. При 30 кадрах в секунду за кадр обычно проходят два тика. В обоих случаях физика использует шаг `1 / 60` секунды.

В этом мире всего одна пара тел, поэтому достаточно первого `enter`. Если добавите ещё объекты, проверяйте идентификаторы `entityA` и `entityB`. В следующем уроке используем их для подсчёта касаний.
