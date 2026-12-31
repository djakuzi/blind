export interface iBoxGeometryOptions {
  readonly width: number;
  readonly height: number;
  readonly depth: number;
}

export interface iBoxGeometry extends iBoxGeometryOptions {
  readonly type: 'box';
}
