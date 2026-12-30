import { ecs } from '#ecs';
import type { iCollider } from './collider.types';

export const Collider = ecs.defineComponent<iCollider>('physics.collider');
