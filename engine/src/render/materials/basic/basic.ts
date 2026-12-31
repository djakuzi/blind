import { freezeDescription } from '../../helpers/description';
import type { iBasicMaterial, iBasicMaterialOptions } from './basic.types';

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

const create = ({ color, opacity = 1 }: iBasicMaterialOptions): iBasicMaterial => {
  if (typeof color !== 'string' || !HEX_COLOR.test(color)) throw new RangeError('Material color must be in #RRGGBB format');

  if (!Number.isFinite(opacity) || opacity < 0 || opacity > 1) throw new RangeError('Material opacity must be between 0 and 1');

  return freezeDescription({ type: 'basic', color: color.toLowerCase(), opacity });
};

export const Basic = { create };
