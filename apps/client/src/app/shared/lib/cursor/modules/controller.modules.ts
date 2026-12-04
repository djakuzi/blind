import { LibScheduler } from '@/core/lib/scheduler';

export type tAppCursor = 'default' | 'pointer' | 'text' | 'disabled' | 'grab' | 'grabbing';

export interface iCursorRequest<TTarget> {
  gesture: 'hold' | 'drag';
  pointerId: number;
  target: TTarget;
}

export interface iCursorHover {
  cursor: Exclude<tAppCursor, 'grabbing'>;
  cursorOnMove?: 'grab';
}

interface iCursorPointer {
  id: number;
  buttons: number;
}

type tCursorMotion = 'move' | 'stop';

interface iCursorControllerOptions<TTarget> {
  onChange(cursor: tAppCursor): void;
  isTargetConnected(target: TTarget): boolean;
  refreshHoverOnIdle?(): void;
}

const POINTER_IDLE_DELAY = 90;

function createController<TTarget>(options: iCursorControllerOptions<TTarget>) {
  const requests = new Map<symbol, iCursorRequest<TTarget>>();
  const idleTimer = LibScheduler.createTimeout();
  let pointer: iCursorPointer | undefined;
  let hover: iCursorHover | undefined;
  let isMoving = false;
  let current: tAppCursor | undefined;

  function resolveGesture(): tAppCursor | undefined {
    let held = false;
    for (const request of requests.values()) {
      if (!options.isTargetConnected(request.target) || (pointer && pointer.id !== request.pointerId)) {
        continue;
      }

      if (request.gesture === 'drag') {
        return 'grabbing';
      }

      held = true;
    }

    return held ? 'pointer' : undefined;
  }

  function resolveHover(): tAppCursor {
    if (!hover) {
      return 'default';
    }

    if (hover.cursor !== 'disabled' && isMoving && pointer?.buttons === 0 && hover.cursorOnMove) {
      return hover.cursorOnMove;
    }

    return hover.cursor;
  }

  function updateCursor() {
    const cursor = resolveGesture() ?? resolveHover();
    if (current !== cursor) {
      current = cursor;
      options.onChange(cursor);
    }
  }

  function stopMotion() {
    idleTimer.cancel();
    isMoving = false;
  }

  function setHover(nextPointer: iCursorPointer | undefined, nextHover: iCursorHover | undefined, motion?: tCursorMotion) {
    pointer = nextPointer;
    hover = nextHover;

    if (motion === 'move' && pointer?.buttons === 0 && hover?.cursorOnMove) {
      isMoving = true;
      idleTimer.start(() => {
        stopMotion();
        options.refreshHoverOnIdle?.();
        updateCursor();
      }, POINTER_IDLE_DELAY);
    } else if (motion) {
      stopMotion();
    }

    updateCursor();
  }

  function claim(owner: symbol, request: iCursorRequest<TTarget>) {
    requests.set(owner, request);
    updateCursor();
  }

  function release(owner: symbol) {
    if (!requests.delete(owner)) {
      return false;
    }

    updateCursor();
    return true;
  }

  function endPointer(nextPointer: iCursorPointer, nextHover: iCursorHover | undefined) {
    for (const [owner, request] of requests) {
      if (request.pointerId === nextPointer.id) {
        requests.delete(owner);
      }
    }

    setHover(nextPointer, nextHover, 'stop');
  }

  function reset() {
    requests.clear();
    setHover(undefined, undefined, 'stop');
  }

  return { setHover, claim, release, endPointer, reset };
}

export const moduleController = {
  createController,
};
