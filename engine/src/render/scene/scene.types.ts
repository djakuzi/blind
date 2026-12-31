import type { tRenderObject } from '../objects/objects.types';

export interface iScene {
  /** Returns false if the ID is already present. */
  add(object: tRenderObject): boolean;
  /** Replaces an existing description without changing its place in the scene. */
  update(object: tRenderObject): boolean;
  remove(id: number): boolean;
  has(id: number): boolean;
  get(id: number): tRenderObject | undefined;
  /** Immutable snapshot in insertion order. */
  getObjects(): readonly tRenderObject[];
  clear(): void;
}
