import { createInputActionBus } from '../events/actionBus';
import { createInputFocus } from '../focus/controller';
import type { iInputFocusScope } from '../focus/controller';
import type { iInputContextOptions, tInputEvent } from '../type';
import { createInputTargets } from '../targets/targets';
import { createInputLayers } from '../layers/layers';
import { createInputSessions } from './sessions';
import { getInputActions } from './bindings';

export function createInputContexts() {
  const contexts = new Map<string, iInputContextOptions>();
  const actionBus = createInputActionBus();
  const targets = createInputTargets((registration) => sessions.cancelTarget(registration));
  const focus = createInputFocus(getFocusScope, () => (activeContext === undefined ? undefined : contexts.get(activeContext)?.focus));
  let activeContext: string | undefined;
  const layers = createInputLayers({
    hasContext: (context) => contexts.has(context),
    onActiveLayerChange(context, previous) {
      if (activeContext === context) {
        focus.clearHoverFocus();
        sessions.cancelLayer(context, previous);
      }
    },
    actionBus,
  });
  const sessions = createInputSessions({
    getActiveScope() {
      if (activeContext === undefined) return;
      const options = contexts.get(activeContext);
      if (!options) return;
      const layer = layers.getActiveRecord(activeContext);
      return { context: activeContext, options, layerId: layer?.id, root: layer?.element };
    },
    getLayerRoot: (context, layerId) => layers.getLayers(context).find((layer) => layer.id === layerId)?.element,
    isActiveLayer: (context, layerId) => activeContext === context && layers.getActiveRecord(context)?.id === layerId,
    emitAction: actionBus.emit,
    targets,
  });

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
    focus.clearHoverFocus();
    sessions.cancelAll();
  }

  function getFocusScope(): iInputFocusScope | undefined {
    if (activeContext === undefined) return;
    const options = contexts.get(activeContext)?.focus;
    if (!options) return;
    const stack = layers.getLayers(activeContext);
    const active = layers.getActiveRecord(activeContext);
    if (!active?.element) return;
    const excludedRoots = stack.flatMap((layer) =>
      layer !== active && layer.element && layer.element !== active.element && active.element?.contains(layer.element)
        ? [layer.element]
        : [],
    );
    return { root: active.element, excludedRoots, options, trapFocus: active.trapFocus };
  }

  function handleFocusChange() {
    focus.clearHoverFocus();
    sessions.handleFocusChange();
  }

  function handleInput(input: tInputEvent) {
    const options = activeContext === undefined ? undefined : contexts.get(activeContext);
    if (input.source === 'keyboard' && input.name === 'press' && options && getInputActions(options, input).length > 0) {
      focus.clearHoverFocus();
    }
    sessions.handleInput(input);
  }

  return {
    createContext,
    setActiveContext,
    getActiveContext: () => activeContext,
    openLayer: layers.openLayer,
    getActiveLayer: layers.getActiveLayer,
    getFocusableElements: focus.getFocusableElements,
    handleFocusNavigation: focus.handleFocusNavigation,
    handlePointerFocus: focus.handlePointerFocus,
    handlePointerFocusLeave: focus.handlePointerFocusLeave,
    clearHoverFocus: focus.clearHoverFocus,
    handleFocusChange,
    subscribeAction: actionBus.subscribe,
    registerTarget: targets.register,
    handleInput,
  };
}
