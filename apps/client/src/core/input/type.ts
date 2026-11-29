import type { tInputNavigationDirection } from './navigation/navigation';

export type tInputEventName = 'press' | 'release' | 'move' | 'cancel' | 'wheel';

export interface iKeyboardInputEvent {
  source: 'keyboard';
  name: 'press' | 'release' | 'cancel';
  control: string;
  key: string;
  target: EventTarget | null;
}

export interface iPointerInputEvent {
  source: 'mouse' | 'touch' | 'pen' | 'unknown';
  name: Exclude<tInputEventName, 'wheel'>;
  pointerId: number;
  pointerType: string;
  isPrimary: boolean;
  position: { x: number; y: number };
  control: 'left' | 'middle' | 'right' | 'back' | 'forward' | null;
  button: number;
  buttons: number;
  target: EventTarget | null;
}

export interface iWheelInputEvent {
  source: 'wheel';
  name: 'wheel';
  deltaX: number;
  deltaY: number;
  deltaMode: number;
  target: EventTarget | null;
  preventDefault(): void;
}

export type tInputEvent = iKeyboardInputEvent | iPointerInputEvent | iWheelInputEvent;
export type tInputListener<T extends tInputEventName = tInputEventName> = (event: tInputEvent & { name: T }) => void;

export interface iInputState {
  pressedKeys: readonly string[];
  pointers: readonly iPointerInputEvent[];
}

export interface iInputSubscription {
  unsubscribe(): void;
}

export type tInputBinding =
  | { source: 'keyboard'; control: string }
  | { source: 'mouse'; control: 'left' | 'middle' | 'right' | 'back' | 'forward' }
  | { source: 'touch' }
  | { source: 'wheel' };

export interface iInputContextOptions {
  bindings: Record<string, readonly tInputBinding[]>;
  focus?: iInputFocusOptions;
}

export interface iInputFocusOptions {
  navigation?: Partial<Record<tInputNavigationDirection, readonly string[]>>;
  nativeTabNavigation?: boolean;
  focusOnHover?: boolean;
  blurOnHoverLeave?: boolean;
  focusOnPress?: boolean;
}

export interface iInputLayerOptions {
  element?: HTMLElement;
  priority?: number;
  trapFocus?: boolean;
}

export interface iInputActionEvent {
  context: string;
  layerId?: symbol;
  action: string;
  phase: tInputEventName;
  input: tInputEvent;
}

export type tInputActionListener = (event: iInputActionEvent) => void;

export interface iInputTargetEvent extends iInputActionEvent {
  target: HTMLElement;
}

export type tInputTargetListener = (event: iInputTargetEvent) => void;

export interface iInputTargetOptions {
  pointerOnly?: boolean;
  requireFocus?: boolean;
  directTarget?: boolean;
  receiveFromChildren?: boolean;
  releaseOutside?: boolean;
}

export interface iInputLayer {
  readonly id: symbol;
  readonly element?: HTMLElement;
  subscribe(action: string, listener: tInputActionListener): iInputSubscription;
  close(): void;
}
