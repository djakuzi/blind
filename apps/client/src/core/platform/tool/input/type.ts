import type { iPlatformValue } from '../../type';

export interface iInputCapabilities {
  pointerEvents: boolean;
  touch: {
    maxPoints: number | null;
  };
  pointer: {
    fine: boolean | null;
    hover: boolean | null;
  };
}

export interface iInputAdapter {
  getCapabilities(): iPlatformValue<iInputCapabilities>;
}
