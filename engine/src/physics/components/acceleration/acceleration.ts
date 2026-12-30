import { ecs } from '#ecs';
import type { iVector3 } from '#math';

export const Acceleration = ecs.defineComponent<iVector3>('physics.acceleration');
