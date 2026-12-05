import type { InjectionKey, Ref } from 'vue';

export interface iFillContext {
  rootElement: Ref<HTMLElement | null>;
  progressRatio: Readonly<Ref<number>>;
  isActive: Readonly<Ref<boolean>>;
  isHolding: Readonly<Ref<boolean>>;
  sampleCoverage: Ref<((x: number, y: number, progress: number) => number) | undefined>;
}

export const FILL_CONTEXT = Symbol('fill-context') as InjectionKey<iFillContext>;
