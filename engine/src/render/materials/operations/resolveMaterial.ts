import { Basic } from '../basic/basic';
import { resolveDescription } from '../../helpers/description';
import type { tRenderMaterial } from '../materials.types';

export const resolveMaterial = (value: tRenderMaterial): tRenderMaterial => {
  switch (value?.type) {
    case 'basic':
      return resolveDescription(value, Basic.create);
    default:
      throw new RangeError('Unsupported render material');
  }
};
