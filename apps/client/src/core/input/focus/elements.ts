import { InputAttributes } from './attributes';
import { isInputElementAvailable } from '../dom/availability';

const FOCUSABLE_SELECTOR =
  'button, input, select, textarea, a[href], area[href], [tabindex], [contenteditable=""], [contenteditable="true"]';

export function isFocusableElement(element: HTMLElement, root: HTMLElement, excludedRoots: readonly HTMLElement[]): boolean {
  if (!root.isConnected || !root.contains(element)) return false;
  if (excludedRoots.some((excluded) => excluded === element || excluded.contains(element))) return false;
  if (!isInputElementAvailable(element) || !element.matches(FOCUSABLE_SELECTOR)) return false;
  if (element.getClientRects().length === 0) return false;
  const style = element.ownerDocument.defaultView?.getComputedStyle(element);
  return style !== undefined && style.visibility !== 'hidden' && style.visibility !== 'collapse';
}

export function getFocusableElements(root: HTMLElement, excludedRoots: readonly HTMLElement[]): HTMLElement[] {
  if (!root.isConnected) return [];

  const selector = `[${InputAttributes.Focus}]`;
  const elements = [...(root.matches(selector) ? [root] : []), ...root.querySelectorAll<HTMLElement>(selector)];

  return elements.filter((element) => isFocusableElement(element, root, excludedRoots));
}

export function getTabbableElements(root: HTMLElement, excludedRoots: readonly HTMLElement[]): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)]
    .filter(
      (element) =>
        isFocusableElement(element, root, excludedRoots) &&
        (element.tabIndex >= 0 || (element.isContentEditable && !element.hasAttribute('tabindex'))),
    )
    .sort((first, second) => {
      const firstIndex = first.tabIndex > 0 ? first.tabIndex : Infinity;
      const secondIndex = second.tabIndex > 0 ? second.tabIndex : Infinity;
      return firstIndex === secondIndex ? 0 : firstIndex - secondIndex;
    });
}
