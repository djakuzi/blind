import type { tInputNavigationDirection } from '../navigation/navigation';
import type { iInputFocusOptions } from '../type';
import { InputAttributes } from './attributes';
import { getFocusableElements as findFocusableElements } from './elements';
import { findFocusNeighbor, ownsFocusDirection } from './navigation';
import { focusPointerTarget } from './pointer';

export interface iInputFocusScope {
  root: HTMLElement;
  excludedRoots: HTMLElement[];
  options: iInputFocusOptions;
}

export function createInputFocus(getScope: () => iInputFocusScope | undefined, getOptions: () => iInputFocusOptions | undefined) {
  function getFocusableElements(): HTMLElement[] {
    const scope = getScope();
    return scope ? findFocusableElements(scope.root, scope.excludedRoots) : [];
  }

  function handleFocusNavigation(event: KeyboardEvent) {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Tab' && getOptions()?.nativeTabNavigation === false) {
      event.preventDefault();
      return;
    }
    const scope = getScope();
    const navigation = scope?.options.navigation;
    if (!scope || !navigation) return;
    const direction = (Object.keys(navigation) as tInputNavigationDirection[]).find((key) => navigation[key]?.includes(event.code));
    if (!direction) return;
    const activeElement = scope.root.ownerDocument.activeElement;
    if (activeElement instanceof HTMLElement && (activeElement.isContentEditable || activeElement.matches('input, textarea, select'))) {
      const canNavigateFromSearch =
        activeElement.matches('input[type="search"]') &&
        scope.root.contains(activeElement) &&
        activeElement.hasAttribute(InputAttributes.Focus) &&
        direction === 'down' &&
        event.code === 'ArrowDown' &&
        !event.shiftKey;
      if (!canNavigateFromSearch) return;
    }
    const elements = findFocusableElements(scope.root, scope.excludedRoots);
    if (elements.length === 0) return;
    const current =
      elements.find((element) => element === activeElement || element.contains(activeElement)) ??
      (activeElement instanceof HTMLElement && activeElement.hasAttribute(InputAttributes.Focus) && scope.root.contains(activeElement)
        ? activeElement
        : undefined);
    if (current && ownsFocusDirection(current, scope.root, direction)) return;
    const next = current ? findFocusNeighbor(current, elements, direction) : elements[0];
    if (!next && activeElement instanceof HTMLElement && activeElement.matches('input[type="search"]')) return;
    event.preventDefault();
    next?.focus();
  }

  function handlePointerFocus(event: PointerEvent) {
    if (!event.isPrimary) return;
    const scope = getScope();
    if (!scope) return;
    const isHover = event.type === 'pointerover';
    if (isHover && (!scope.options.focusOnHover || event.pointerType !== 'mouse' || event.buttons !== 0)) return;
    if (!isHover && (!scope.options.focusOnPress || (event.pointerType === 'mouse' && event.button !== 0))) return;
    focusPointerTarget(event, scope.root, scope.excludedRoots, isHover);
  }

  return { getFocusableElements, handleFocusNavigation, handlePointerFocus };
}
