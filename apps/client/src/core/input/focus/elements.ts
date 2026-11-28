import { InputAttributes } from './attributes';

const FOCUSABLE_SELECTOR =
  'button, input, select, textarea, a[href], area[href], [tabindex], [contenteditable=""], [contenteditable="true"]';

export function getFocusableElements(root: HTMLElement, excludedRoots: readonly HTMLElement[]): HTMLElement[] {
  if (!root.isConnected) return [];

  const selector = `[${InputAttributes.Focus}]`;
  const elements = [...(root.matches(selector) ? [root] : []), ...root.querySelectorAll<HTMLElement>(selector)];

  return elements.filter((element) => {
    if (excludedRoots.some((excluded) => excluded === element || excluded.contains(element))) return false;
    if (element.hasAttribute(InputAttributes.FocusDisabled)) return false;
    if (!element.matches(FOCUSABLE_SELECTOR) || element.matches(':disabled')) return false;
    if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
    if (element.getClientRects().length === 0) return false;
    const style = element.ownerDocument.defaultView?.getComputedStyle(element);
    return style !== undefined && style.visibility !== 'hidden' && style.visibility !== 'collapse';
  });
}
