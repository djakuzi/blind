import { ecs } from '#ecs';
import type { iVector3 } from '#math';

export const Position = ecs.defineComponent<iVector3>('physics.position');
