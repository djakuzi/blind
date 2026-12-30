import { ecs } from '#ecs';
import type { iBody } from './body.types';

export const Body = ecs.defineComponent<iBody>('physics.body');
