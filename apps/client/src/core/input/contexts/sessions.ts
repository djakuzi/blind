import type { iInputActionEvent, iInputContextOptions, tInputEvent } from '../type';
import { getInputActions } from './bindings';
import { isInputTargetValid } from '../targets/targets';
import type { createInputTargets, iInputTargetRegistration } from '../targets/targets';

interface iInputSessionScope {
  context: string;
  options: iInputContextOptions;
  layerId?: symbol;
  root?: HTMLElement;
}

interface iActiveInput {
  context: string;
  layerId?: symbol;
  actions: string[];
  startedActions: string[];
  input: tInputEvent;
  targets: Map<string, iInputTargetRegistration>;
  startedTargets: Set<string>;
}

interface iInputSessionsDependencies {
  getActiveScope(): iInputSessionScope | undefined;
  getLayerRoot(context: string, layerId?: symbol): HTMLElement | undefined;
  isActiveLayer(context: string, layerId?: symbol): boolean;
  emitAction(event: iInputActionEvent, canContinue?: () => boolean): void;
  targets: ReturnType<typeof createInputTargets>;
}

export function createInputSessions(dependencies: iInputSessionsDependencies) {
  const activeInputs = new Map<string, iActiveInput>();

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
        dependencies.emitAction({ context: active.context, layerId: active.layerId, action, phase: 'cancel', input });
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

  function handleInput(input: tInputEvent) {
    const key = input.source === 'keyboard' ? `keyboard:${input.control}` : `pointer:${input.pointerId}`;
    if (input.name === 'press') {
      const scope = dependencies.getActiveScope();
      if (!scope) return;
      const actions = getInputActions(scope.options, input);
      if (actions.length === 0) return;
      const registeredTargets = new Map<string, iInputTargetRegistration>();
      if (scope.root) {
        for (const action of actions) {
          const target = dependencies.targets.find(scope.root, action, input);
          if (target) registeredTargets.set(action, target);
        }
      }
      activeInputs.set(key, {
        context: scope.context,
        layerId: scope.layerId,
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
    const canContinue = () => activeInputs.get(key) === active;
    for (const action of active.actions) {
      if (!canContinue()) break;
      if (input.name === 'press') active.startedActions.push(action);
      if (isFinal) {
        const index = active.startedActions.indexOf(action);
        if (index !== -1) active.startedActions.splice(index, 1);
      }
      dependencies.emitAction({ context: active.context, layerId: active.layerId, action, phase: input.name, input }, canContinue);
      if (!canContinue()) break;
      const target = active.targets.get(action);
      if (!target || !dependencies.targets.isRegistered(target)) continue;
      const root = dependencies.getLayerRoot(active.context, active.layerId);
      const isActiveLayer = dependencies.isActiveLayer(active.context, active.layerId);
      if (input.name !== 'cancel' && (!isActiveLayer || !root || !isInputTargetValid(target, root, input))) {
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
      if (isFinal) active.startedTargets.delete(action);
      target.listener({ context: active.context, layerId: active.layerId, action, phase: input.name, input, target: target.element });
    }
    if (isFinal && activeInputs.get(key) === active) activeInputs.delete(key);
  }

  return {
    handleInput,
    handleFocusChange,
    cancelTarget,
    cancelAll: () => cancelInputs(() => true),
    cancelLayer: (context: string, layerId?: symbol) => cancelInputs((input) => input.context === context && input.layerId === layerId),
  };
}
