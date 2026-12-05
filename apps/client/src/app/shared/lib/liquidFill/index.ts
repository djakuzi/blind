import { moduleEdge } from './modules/edge.modules';
import { moduleMap } from './modules/map.modules';

export const LibLiquidFill = {
  ...moduleMap,
  ...moduleEdge,
};
