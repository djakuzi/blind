import type { iComponent } from './component.types';

/** Defines a typed component identity, without allocating per-world storage. */
export const defineComponent = <T extends object>(name: string): iComponent<T> => {
  if (!name.trim()) throw new Error('Component name must not be empty');

  return Object.freeze({ name }) as iComponent<T>;
};
