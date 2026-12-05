import { moduleController } from './modules/controller.modules';

export type { iCursorHover, iCursorRequest, tAppCursor } from './modules/controller.modules';

export const LibCursor = {
  ...moduleController,
};
