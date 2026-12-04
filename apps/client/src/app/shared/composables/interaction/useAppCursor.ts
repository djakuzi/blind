import { inject, onBeforeUnmount } from 'vue';
import type { InjectionKey } from 'vue';
import type { iCursorRequest } from '@/app/shared/lib/cursor';

interface iAppCursorController {
  claim(owner: symbol, request: iCursorRequest<Element>): void;
  release(owner: symbol): void;
}

export const APP_CURSOR_CONTEXT: InjectionKey<iAppCursorController> = Symbol('app cursor');

export function useAppCursor() {
  const controller = inject(APP_CURSOR_CONTEXT, null);
  const owner = Symbol('cursor owner');

  function claim(request: iCursorRequest<Element>) {
    controller?.claim(owner, request);
  }

  function release() {
    controller?.release(owner);
  }

  onBeforeUnmount(release);

  return { claim, release };
}
