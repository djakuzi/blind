interface iEntry<T> {
  readonly resource: T;
  used: boolean;
}

export const createResourceCache = <T extends object, R extends { dispose(): void }>(
  getKey: (value: T) => string,
  create: (value: T) => R,
) => {
  // Descriptions are immutable. Memoize keys only, so old descriptions cannot retain disposed resources.
  const keys = new WeakMap<T, string>();
  const entries = new Map<string, iEntry<R>>();

  const get = (value: T): R => {
    let key = keys.get(value);

    if (key === undefined) {
      key = getKey(value);
      keys.set(value, key);
    }

    let entry = entries.get(key);

    if (!entry) {
      entry = { resource: create(value), used: true };
      entries.set(key, entry);
    }

    entry.used = true;

    return entry.resource;
  };

  const collect = (entry: iEntry<R>, key: string): void => {
    if (entry.used) {
      entry.used = false;

      return;
    }

    entries.delete(key);
    entry.resource.dispose();
  };

  const dispose = (): void => {
    for (const entry of entries.values()) entry.resource.dispose();

    entries.clear();
  };

  return { get, sweep: () => entries.forEach(collect), dispose };
};
