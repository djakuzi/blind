import { ecs } from '#ecs';
import type { iVector3 } from '#math';

export const Velocity = ecs.defineComponent<iVector3>('physics.velocity');
