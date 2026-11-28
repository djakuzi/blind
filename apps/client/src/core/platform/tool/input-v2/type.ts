import type { iPlatformValue } from '../../type';

export interface iInputV2Capabilities {
  pointerEvents: boolean;
  touch: {
    maxPoints: number | null;
  };
  pointer: {
    fine: boolean | null;
    hover: boolean | null;
  };
}

export interface iInputV2Adapter {
  getCapabilities(): iPlatformValue<iInputV2Capabilities>;
}
