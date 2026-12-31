import { onBeforeUnmount, onMounted, ref } from 'vue';
import { loop } from '@blind/engine';
import { LibScheduler } from '@/core/lib/scheduler';

export function useSandboxLoop(tickRate: number, onTick: (deltaTime: number) => void, onFrame: (tick: number) => void) {
  const frame = LibScheduler.createAnimationFrame();
  const speed = ref('1');
  const paused = ref(false);
  const tick = ref(0);
  let previousTime: number | undefined;

  function createClock() {
    return loop.createLoop({
      tickRate,
      maxTicksPerUpdate: 12,
      onTick(deltaTime) {
        onTick(deltaTime);
      },
    });
  }

  let clock = createClock();

  function refresh() {
    tick.value = clock.getTick();
    onFrame(tick.value);
  }

  function update(time: number) {
    const seconds = previousTime === undefined ? 0 : (time - previousTime) / 1000;
    previousTime = time;

    clock.update(Math.min(seconds, 0.1) * Number(speed.value));

    if (tick.value !== clock.getTick()) refresh();
    if (!paused.value) frame.request(update);
  }

  function syncFrame() {
    previousTime = undefined;
    frame.cancel();

    if (!paused.value && !document.hidden) frame.request(update);
  }

  function setPaused(value: boolean) {
    if (value) clock.pause();
    else clock.resume();

    paused.value = value;
    syncFrame();
  }

  function step() {
    if (!paused.value) setPaused(true);

    clock.step();
    refresh();
  }

  function restart() {
    clock.dispose();
    clock = createClock();
    clock.start();
    paused.value = false;
    refresh();
    syncFrame();
  }

  onMounted(() => {
    clock.start();
    refresh();
    syncFrame();
    document.addEventListener('visibilitychange', syncFrame);
  });

  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', syncFrame);
    frame.cancel();
    clock.dispose();
  });

  return { speed, tick, paused, step, setPaused, restart };
}
