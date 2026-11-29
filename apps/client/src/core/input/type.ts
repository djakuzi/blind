import type { tInputNavigationDirection } from './navigation/navigation';

export type tInputEventName = 'press' | 'release' | 'move' | 'cancel';

export interface iKeyboardInputEvent {
  source: 'keyboard';
  name: 'press' | 'release' | 'cancel';
  control: string;
  key: string;
  target: EventTarget | null;
}

export interface iPointerInputEvent {
  source: 'mouse' | 'touch' | 'pen' | 'unknown';
  name: tInputEventName;
  pointerId: number;
  pointerType: string;
  isPrimary: boolean;
  position: { x: number; y: number };
  control: 'left' | 'middle' | 'right' | 'back' | 'forward' | null;
  button: number;
  buttons: number;
  target: EventTarget | null;
}

export type tInputEvent = iKeyboardInputEvent | iPointerInputEvent;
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
  | { source: 'touch' };

export interface iInputContextOptions {
  bindings: Record<string, readonly tInputBinding[]>;
  focus?: iInputFocusOptions;
}

export interface iInputFocusOptions {
  navigation?: Partial<Record<tInputNavigationDirection, readonly string[]>>;
  focusOnHover?: boolean;
  focusOnPress?: boolean;
}

export interface iInputLayerOptions {
  element?: HTMLElement;
  priority?: number;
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
}

export interface iInputLayer {
  readonly id: symbol;
  readonly element?: HTMLElement;
  subscribe(action: string, listener: tInputActionListener): iInputSubscription;
  close(): void;
}
