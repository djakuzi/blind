import type { iComponentKey } from '../storage/component/component.types';
import type { iSystemContext, tSystem } from '../system/system.types';

export interface iWorld extends iSystemContext {
  registerComponent(component: iComponentKey): boolean;
  clearEntities(): void;
  addSystem(system: tSystem): boolean;
  removeSystem(system: tSystem): boolean;
  runSystems(deltaTime: number): void;
}
