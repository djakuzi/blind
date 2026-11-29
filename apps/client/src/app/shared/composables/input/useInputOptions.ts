import { computed } from 'vue';
import { UI_INPUT_ACTION } from '@/app/shared/constants/input/uiInput.const';
import type { iInputOptions, PropsInput } from '@/app/shared/types/props/input.props';

export function useInputOptions(
  props: PropsInput,
  { focus: defaultFocus = true, action: defaultAction = UI_INPUT_ACTION.activate }: iInputOptions = {},
) {
  const inputFocus = computed(() => props.input?.focus ?? defaultFocus);
  const inputAction = computed(() => props.input?.action ?? defaultAction);

  return { inputFocus, inputAction };
}
