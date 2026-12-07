import type { iComponentKey } from '../storage/component/component.types';

export interface iQuery {
  readonly all?: readonly iComponentKey[];
  readonly any?: readonly iComponentKey[];
  readonly none?: readonly iComponentKey[];
}
