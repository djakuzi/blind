import type { iInputContextOptions, tInputBinding, tInputEvent } from '../type';

function matches(binding: tInputBinding, event: tInputEvent) {
  if (binding.source !== event.source) return false;
  if (binding.source === 'touch' || binding.source === 'wheel') return true;
  if (event.source === 'touch' || event.source === 'wheel') return false;
  return binding.control === event.control;
}

export function getInputActions(context: iInputContextOptions, input: tInputEvent): string[] {
  return Object.entries(context.bindings)
    .filter(([, bindings]) => bindings.some((binding) => matches(binding, input)))
    .map(([action]) => action);
}
