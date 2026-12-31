import { Body } from './body/body';
import { Position } from './position/position';
import { Velocity } from './velocity/velocity';
import { Acceleration } from './acceleration/acceleration';
import { Collider } from './collider/collider';

export const components = {
  Body,
  Position,
  Velocity,
  Acceleration,
  Collider,
};

export type * from './components.types';
