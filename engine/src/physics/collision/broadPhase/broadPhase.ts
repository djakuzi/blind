import type { iBox } from '#physics/geometry';

/** Returns unique pairs of input indices in stable order without reordering the input. */
export const pairs = (boxes: readonly iBox[], padding = 0): [number, number][] => {
  const sorted = boxes.map((box, index) => ({ box, index })).sort((a, b) => a.box.min.x - b.box.min.x);
  const result: [number, number][] = [];

  for (const [i, { box: a, index: first }] of sorted.entries()) {
    for (let j = i + 1; j < sorted.length; j++) {
      const { box: b, index: second } = sorted[j]!;

      if (b.min.x > a.max.x + padding) break;

      if (a.min.y > b.max.y + padding || b.min.y > a.max.y + padding || a.min.z > b.max.z + padding || b.min.z > a.max.z + padding)
        continue;

      result.push(first < second ? [first, second] : [second, first]);
    }
  }

  return result.sort(([a, b], [c, d]) => a - c || b - d);
};

export const broadPhase = { pairs: (boxes: readonly iBox[]) => pairs(boxes) };
