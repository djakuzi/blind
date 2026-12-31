// Reuse immutable factory results. Plain data (e.g. from JSON) must pass through the factory again.
const descriptions = new WeakSet<object>();

export const freezeDescription = <T extends object>(value: T): Readonly<T> => {
  descriptions.add(value);

  return Object.freeze(value);
};

export const resolveDescription = <T extends object>(value: T, create: (options: T) => T): T =>
  descriptions.has(value) ? value : create(value);
