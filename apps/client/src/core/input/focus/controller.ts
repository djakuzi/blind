import type { tInputNavigationDirection } from '../navigation/navigation';
import type { iInputFocusOptions } from '../type';
import { InputAttributes } from './attributes';
import { getFocusableElements as findFocusableElements, getTabbableElements } from './elements';
import { findFocusNeighbor, ownsFocusDirection } from './navigation';
import { focusPointerTarget } from './pointer';

export interface iInputFocusScope {
  root: HTMLElement;
  excludedRoots: HTMLElement[];
  options: iInputFocusOptions;
  trapFocus: boolean;
}

export function createInputFocus(getScope: () => iInputFocusScope | undefined, getOptions: () => iInputFocusOptions | undefined) {
  let hoverFocusedElement: HTMLElement | undefined;

  function clearHoverFocus() {
    hoverFocusedElement = undefined;
  }

  function getFocusableElements(): HTMLElement[] {
    const scope = getScope();
    return scope ? findFocusableElements(scope.root, scope.excludedRoots) : [];
  }

  function handleFocusNavigation(event: KeyboardEvent) {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    const scope = getScope();
    if (event.key === 'Tab') {
      if (getOptions()?.nativeTabNavigation === false) {
        event.preventDefault();
        return;
      }
      if (scope?.trapFocus) {
        clearHoverFocus();
        event.preventDefault();
        const candidates = getTabbableElements(scope.root, scope.excludedRoots);
        const activeElement = scope.root.ownerDocument.activeElement;
        if (candidates.length === 0) {
          if (!scope.root.contains(activeElement)) scope.root.focus({ preventScroll: true });
          return;
        }
        const current = candidates.findIndex((element) => element === activeElement);
        const next =
          current === -1
            ? event.shiftKey
              ? candidates.length - 1
              : 0
            : (current + (event.shiftKey ? -1 : 1) + candidates.length) % candidates.length;
        candidates[next]?.focus();
        return;
      }
    }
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
    clearHoverFocus();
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
    if (!isHover) {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (event.target instanceof Node && hoverFocusedElement?.contains(event.target)) clearHoverFocus();
      if (!scope.options.focusOnPress) return;
    }

    const previous = scope.root.ownerDocument.activeElement;
    const target = focusPointerTarget(event, scope.root, scope.excludedRoots, isHover);
    if (isHover && scope.options.blurOnHoverLeave && target && target !== previous && getScope()?.root === scope.root) {
      hoverFocusedElement = target;
    }
  }

  function handlePointerFocusLeave(event: PointerEvent) {
    if (!event.isPrimary || event.pointerType !== 'mouse') return;
    const element = hoverFocusedElement;
    if (!element || !(event.target instanceof Node) || !element.contains(event.target)) return;
    if (event.relatedTarget instanceof Node && element.contains(event.relatedTarget)) return;

    clearHoverFocus();
    const scope = getScope();
    if (scope?.options.blurOnHoverLeave && scope.root.contains(element) && element.ownerDocument.activeElement === element) {
      element.blur();
    }
  }

  return { getFocusableElements, handleFocusNavigation, handlePointerFocus, handlePointerFocusLeave, clearHoverFocus };
}
