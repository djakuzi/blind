import type { tInputNavigationDirection } from '../navigation/navigation';
import { InputAttributes } from './attributes';

export function findFocusNeighbor(
  current: HTMLElement,
  elements: readonly HTMLElement[],
  direction: tInputNavigationDirection,
): HTMLElement | undefined {
  const origin = current.getBoundingClientRect();
  const originX = origin.left + origin.width / 2;
  const originY = origin.top + origin.height / 2;
  const horizontal = direction === 'left' || direction === 'right';
  const sign = direction === 'right' || direction === 'down' ? 1 : -1;
  let best: HTMLElement | undefined;
  let bestScore = Infinity;
  let bestAligned = false;

  for (const element of elements) {
    if (element === current) continue;
    const rect = element.getBoundingClientRect();
    const candidateX = rect.left + rect.width / 2;
    const candidateY = rect.top + rect.height / 2;
    if (
      (direction === 'left' && candidateX >= origin.left) ||
      (direction === 'right' && candidateX <= origin.right) ||
      (direction === 'up' && candidateY >= origin.top) ||
      (direction === 'down' && candidateY <= origin.bottom)
    )
      continue;
    const dx = candidateX - originX;
    const dy = candidateY - originY;
    const forward = (horizontal ? dx : dy) * sign;
    if (forward <= 0) continue;
    const crossPosition = horizontal ? originY : originX;
    const crossStart = horizontal ? rect.top : rect.left;
    const crossEnd = horizontal ? rect.bottom : rect.right;
    const originCrossStart = horizontal ? origin.top : origin.left;
    const originCrossEnd = horizontal ? origin.bottom : origin.right;
    const aligned = crossStart < originCrossEnd && crossEnd > originCrossStart;
    const cross = Math.max(crossStart - crossPosition, 0, crossPosition - crossEnd);
    const score = Math.hypot(forward, cross) + cross;
    if ((aligned && !bestAligned) || (aligned === bestAligned && score < bestScore)) {
      best = element;
      bestScore = score;
      bestAligned = aligned;
    }
  }
  return best;
}

export function ownsFocusDirection(element: HTMLElement, root: HTMLElement, direction: tInputNavigationDirection): boolean {
  let node: HTMLElement | null = element;
  while (node && root.contains(node)) {
    const directions = node.getAttribute(InputAttributes.NavigationOwn)?.trim().split(/\s+/) ?? [];
    if (directions.includes(direction)) return true;
    if (node === root) break;
    node = node.parentElement;
  }
  return false;
}
