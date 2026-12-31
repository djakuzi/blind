export interface LocaleControls {
  action: string;
  or: string;
  devices: {
    keyboard: string;
    mouse: string;
    touch: string;
  };
  actions: {
    navigate: string;
    select: string;
    back: string;
  };
  keys: Record<'Enter' | 'Space' | 'Escape', string>;
  buttons: Record<'left' | 'middle' | 'right' | 'back' | 'forward', string>;
  gestures: {
    hover: string;
    wheel: string;
    tap: string;
  };
}
