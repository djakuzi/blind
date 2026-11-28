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

  for (const element of elements) {
    if (element === current) continue;
    const rect = element.getBoundingClientRect();
    const dx = rect.left + rect.width / 2 - originX;
    const dy = rect.top + rect.height / 2 - originY;
    const forward = (horizontal ? dx : dy) * sign;
    if (forward <= 0) continue;
    const cross = Math.abs(horizontal ? dy : dx);
    const score = Math.hypot(forward, cross) + cross;
    if (score < bestScore) {
      best = element;
      bestScore = score;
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
