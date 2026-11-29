import type { createInputActionBus } from '../events/actionBus';
import type { iInputLayer, iInputLayerOptions } from '../type';

export interface iInputLayerRecord {
  id: symbol;
  element?: HTMLElement;
  priority: number;
  trapFocus: boolean;
}

interface iInputLayersDependencies {
  hasContext(context: string): boolean;
  onActiveLayerChange(context: string, previous?: symbol): void;
  actionBus: ReturnType<typeof createInputActionBus>;
}

export function createInputLayers(dependencies: iInputLayersDependencies) {
  const layers = new Map<string, iInputLayerRecord[]>();

  function getLayers(context: string): readonly iInputLayerRecord[] {
    return layers.get(context) ?? [];
  }

  function getActiveRecord(context: string): iInputLayerRecord | undefined {
    return getLayers(context).reduce<iInputLayerRecord | undefined>(
      (active, layer) => (!active || layer.priority >= active.priority ? layer : active),
      undefined,
    );
  }

  function getActiveLayer(context: string): symbol | undefined {
    if (!dependencies.hasContext(context)) throw new Error(`Input context does not exist: ${context}`);
    return getActiveRecord(context)?.id;
  }

  function openLayer(context: string, options: iInputLayerOptions = {}): iInputLayer {
    const previous = getActiveLayer(context);
    const priority = options.priority ?? 0;
    if (!Number.isFinite(priority)) throw new Error('Input layer priority must be a finite number');
    const id = Symbol('input-layer');
    const layer: iInputLayerRecord = { id, element: options.element, priority, trapFocus: options.trapFocus ?? false };
    const stack = layers.get(context) ?? [];
    stack.push(layer);
    layers.set(context, stack);
    if (getActiveLayer(context) !== previous) dependencies.onActiveLayerChange(context, previous);

    let closed = false;
    return {
      id,
      element: layer.element,
      subscribe(action, listener) {
        if (closed) throw new Error('Input layer is closed');
        return dependencies.actionBus.subscribe(context, action, listener, id);
      },
      close() {
        if (closed) return;
        closed = true;
        const index = stack.indexOf(layer);
        const wasActive = getActiveLayer(context) === id;
        if (index !== -1) stack.splice(index, 1);
        if (wasActive) dependencies.onActiveLayerChange(context, id);
        dependencies.actionBus.removeLayer(id);
      },
    };
  }

  return { getLayers, getActiveRecord, getActiveLayer, openLayer };
}
