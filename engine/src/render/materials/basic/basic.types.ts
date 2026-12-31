export interface iBasicMaterialOptions {
  /** Six-digit sRGB color, e.g. #ff0000. */
  readonly color: string;
  /** 0 is fully transparent, 1 is opaque (default). */
  readonly opacity?: number;
}

export interface iBasicMaterial extends Required<iBasicMaterialOptions> {
  readonly type: 'basic';
}
