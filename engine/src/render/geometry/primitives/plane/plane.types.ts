export interface iPlaneGeometryOptions {
  readonly width: number;
  readonly height: number;
}

export interface iPlaneGeometry extends iPlaneGeometryOptions {
  readonly type: 'plane';
}
