import type { tAppScalePresetMode } from '@/app/shared/styles/contracts/appScale.contract';
import type { tAppThemeMode } from '@/app/shared/styles/contracts/appTheme.contract';

export interface LocaleSettings {
  theme: Record<tAppThemeMode, string>;
  scale: Record<tAppScalePresetMode, string>;
  toggle: Record<'on' | 'off', string>;
  controls: {
    action: string;
    keyboard: string;
    mouse: string;
    touch: string;
    or: string;
    navigate: string;
    select: string;
    back: string;
    browse: string;
    confirm: string;
    hover: string;
    backButton: string;
    wheel: string;
    drag: string;
    hold: string;
    tap: string;
    swipe: string;
    holdCard: string;
    keys: Record<'Enter' | 'Space' | 'Escape', string>;
    buttons: Record<'left' | 'middle' | 'right' | 'back' | 'forward', string>;
  };
}
