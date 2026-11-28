import { createInputActionBus } from '../events/actionBus';
import { getFocusableElements as findFocusableElements } from '../focus/elements';
import { findFocusNeighbor, ownsFocusDirection } from '../focus/navigation';
import { focusPointerTarget } from '../focus/pointer';
import { InputAttributes } from '../focus/attributes';
import type { tInputNavigationDirection } from '../navigation/navigation';
import type { iInputContextOptions, iInputLayer, iInputLayerOptions, tInputEvent } from '../type';
import { getInputActions } from './bindings';
import { createInputTargets, isInputTargetValid } from '../targets/targets';
import type { iInputTargetRegistration } from '../targets/targets';

interface iActiveInput {
  context: string;
  layerId?: symbol;
  actions: string[];
  startedActions: string[];
  input: tInputEvent;
  targets: Map<string, iInputTargetRegistration>;
  startedTargets: Set<string>;
}

interface iLayerRecord {
  id: symbol;
  element?: HTMLElement;
  priority: number;
}

export function createInputContexts() {
  const contexts = new Map<string, iInputContextOptions>();
  const actionBus = createInputActionBus();
  const targets = createInputTargets(cancelTarget);
  const activeInputs = new Map<string, iActiveInput>();
  const layers = new Map<string, iLayerRecord[]>();
  let activeContext: string | undefined;

  function createContext(name: string, options: iInputContextOptions) {
    if (contexts.has(name)) throw new Error(`Input context already exists: ${name}`);
    contexts.set(name, {
      bindings: Object.fromEntries(
        Object.entries(options.bindings).map(([action, bindings]) => [action, bindings.map((binding) => ({ ...binding }))]),
      ),
      focus:
        options.focus === undefined
          ? undefined
          : {
              ...options.focus,
              navigation:
                options.focus.navigation === undefined
                  ? undefined
                  : Object.fromEntries(Object.entries(options.focus.navigation).map(([direction, keys]) => [direction, [...keys]])),
            },
    });
    activeContext ??= name;
  }

  function setActiveContext(name: string) {
    if (!contexts.has(name)) throw new Error(`Input context does not exist: ${name}`);
    if (activeContext === name) return;

    activeContext = name;
    cancelInputs(() => true);
  }

  function cancelInputs(matches: (input: iActiveInput) => boolean) {
    const cancelled: iActiveInput[] = [];
    for (const [key, active] of activeInputs) {
      if (matches(active)) {
        activeInputs.delete(key);
        cancelled.push(active);
      }
    }
    for (const active of cancelled) {
      const input: tInputEvent = { ...active.input, name: 'cancel' };
      for (const action of active.startedActions) {
        actionBus.emit({ context: active.context, layerId: active.layerId, action, phase: 'cancel', input });
      }
      for (const action of active.startedTargets) {
        const target = active.targets.get(action);
        target?.listener({ context: active.context, layerId: active.layerId, action, phase: 'cancel', input, target: target.element });
      }
    }
  }

  function cancelTarget(registration: iInputTargetRegistration) {
    for (const active of activeInputs.values()) {
      for (const [action, target] of active.targets) {
        if (target !== registration) continue;
        active.targets.delete(action);
        if (!active.startedTargets.delete(action)) continue;
        const input: tInputEvent = { ...active.input, name: 'cancel' };
        target.listener({ context: active.context, layerId: active.layerId, action, phase: 'cancel', input, target: target.element });
      }
    }
  }

  function getActiveLayerRecord(context: string): iLayerRecord | undefined {
    const stack = layers.get(context) ?? [];
    return stack.reduce<iLayerRecord | undefined>(
      (active, layer) => (!active || layer.priority >= active.priority ? layer : active),
      undefined,
    );
  }

  function getActiveLayer(context: string): symbol | undefined {
    if (!contexts.has(context)) throw new Error(`Input context does not exist: ${context}`);
    return getActiveLayerRecord(context)?.id;
  }

  function getFocusableElements(): HTMLElement[] {
    if (activeContext === undefined || contexts.get(activeContext)?.focus === undefined) return [];
    const stack = layers.get(activeContext) ?? [];
    const active = getActiveLayerRecord(activeContext);
    if (!active?.element) return [];
    const excludedRoots = stack.flatMap((layer) =>
      layer !== active && layer.element && layer.element !== active.element && active.element?.contains(layer.element)
        ? [layer.element]
        : [],
    );
    return findFocusableElements(active.element, excludedRoots);
  }

  function handleFocusNavigation(event: KeyboardEvent) {
    if (activeContext === undefined || event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey)
      return;
    const focus = contexts.get(activeContext)?.focus;
    const navigation = focus?.navigation;
    const root = getActiveLayerRecord(activeContext)?.element;
    if (!navigation || !root) return;
    const direction = (Object.keys(navigation) as tInputNavigationDirection[]).find((key) => navigation[key]?.includes(event.code));
    if (!direction) return;
    const activeElement = root.ownerDocument.activeElement;
    if (activeElement instanceof HTMLElement && (activeElement.isContentEditable || activeElement.matches('input, textarea, select')))
      return;
    const elements = getFocusableElements();
    if (elements.length === 0) return;
    const current =
      elements.find((element) => element === activeElement || element.contains(activeElement)) ??
      (activeElement instanceof HTMLElement && activeElement.hasAttribute(InputAttributes.Focus) && root.contains(activeElement)
        ? activeElement
        : undefined);
    if (current && ownsFocusDirection(current, root, direction)) return;
    event.preventDefault();
    const next = current ? findFocusNeighbor(current, elements, direction) : elements[0];
    next?.focus();
  }

  function handlePointerFocus(event: PointerEvent) {
    if (activeContext === undefined || !event.isPrimary) return;
    const focus = contexts.get(activeContext)?.focus;
    const root = getActiveLayerRecord(activeContext)?.element;
    if (!focus || !root) return;

    const isHover = event.type === 'pointerover';
    if (isHover && (!focus.focusOnHover || event.pointerType !== 'mouse' || event.buttons !== 0)) return;
    if (!isHover && (!focus.focusOnPress || (event.pointerType === 'mouse' && event.button !== 0))) return;
    focusPointerTarget(event, root, getFocusableElements(), isHover);
  }

  function handleFocusChange() {
    const registrations = new Set<iInputTargetRegistration>();
    for (const active of activeInputs.values()) {
      for (const target of active.targets.values()) {
        if (target.options.requireFocus === false) continue;
        const focused = target.element.ownerDocument.activeElement;
        if (target.element !== focused && !target.element.contains(focused)) registrations.add(target);
      }
    }
    for (const target of registrations) cancelTarget(target);
  }

  function openLayer(context: string, options: iInputLayerOptions = {}): iInputLayer {
    const previous = getActiveLayer(context);
    const priority = options.priority ?? 0;
    if (!Number.isFinite(priority)) throw new Error('Input layer priority must be a finite number');
    const id = Symbol('input-layer');
    const layer: iLayerRecord = { id, element: options.element, priority };
    const stack = layers.get(context) ?? [];
    stack.push(layer);
    layers.set(context, stack);
    if (activeContext === context && getActiveLayer(context) !== previous) {
      cancelInputs((input) => input.context === context && input.layerId === previous);
    }

    let closed = false;
    return {
      id,
      element: layer.element,
      subscribe(action, listener) {
        if (closed) throw new Error('Input layer is closed');
        return actionBus.subscribe(context, action, listener, id);
      },
      close() {
        if (closed) return;
        closed = true;
        const index = stack.indexOf(layer);
        const wasActive = getActiveLayer(context) === id;
        if (index !== -1) stack.splice(index, 1);
        if (wasActive && activeContext === context) cancelInputs((input) => input.context === context && input.layerId === id);
        actionBus.removeLayer(id);
      },
    };
  }

  function handleInput(input: tInputEvent) {
    const key = input.source === 'keyboard' ? `keyboard:${input.control}` : `pointer:${input.pointerId}`;
    if (input.name === 'press') {
      if (activeContext === undefined) return;
      const context = contexts.get(activeContext);
      if (!context) return;
      const actions = getInputActions(context, input);
      if (actions.length === 0) return;
      const layer = getActiveLayerRecord(activeContext);
      const registeredTargets = new Map<string, iInputTargetRegistration>();
      if (layer?.element) {
        for (const action of actions) {
          const target = targets.find(layer.element, action, input);
          if (target) registeredTargets.set(action, target);
        }
      }
      activeInputs.set(key, {
        context: activeContext,
        layerId: layer?.id,
        actions,
        startedActions: [],
        input,
        targets: registeredTargets,
        startedTargets: new Set(),
      });
    }

    const active = activeInputs.get(key);
    if (!active) return;
    active.input = input;
    const isFinal = input.name === 'release' || input.name === 'cancel';
    if (isFinal) activeInputs.delete(key);
    const canContinue = () => isFinal || activeInputs.get(key) === active;
    for (const action of active.actions) {
      if (!canContinue()) break;
      if (input.name === 'press') active.startedActions.push(action);
      actionBus.emit({ context: active.context, layerId: active.layerId, action, phase: input.name, input }, canContinue);
      if (!canContinue()) break;
      const target = active.targets.get(action);
      if (!target) continue;
      const root = layers.get(active.context)?.find((layer) => layer.id === active.layerId)?.element;
      if (input.name !== 'cancel' && (!root || !isInputTargetValid(target, root, input))) {
        active.targets.delete(action);
        if (active.startedTargets.delete(action)) {
          const cancelled: tInputEvent = { ...input, name: 'cancel' };
          target.listener({
            context: active.context,
            layerId: active.layerId,
            action,
            phase: 'cancel',
            input: cancelled,
            target: target.element,
          });
        }
        continue;
      }
      if (input.name === 'press') active.startedTargets.add(action);
      target.listener({ context: active.context, layerId: active.layerId, action, phase: input.name, input, target: target.element });
    }
  }

  return {
    createContext,
    setActiveContext,
    getActiveContext: () => activeContext,
    openLayer,
    getActiveLayer,
    getFocusableElements,
    handleFocusNavigation,
    handlePointerFocus,
    handleFocusChange,
    subscribeAction: actionBus.subscribe,
    registerTarget: targets.register,
    handleInput,
  };
}
