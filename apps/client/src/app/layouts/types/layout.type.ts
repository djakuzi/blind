export type tLayoutSafeArea = boolean | 'none' | 'horizontal' | 'vertical';
export type tLayoutHeaderPriority = 'exit' | 'back';

export interface iLayoutHeaderMeta {
  visible?: boolean;
  logo?: boolean;
  back?: boolean;
  exit?: boolean;
  priority?: tLayoutHeaderPriority;
}

export interface iLayoutRouteMeta {
  header?: iLayoutHeaderMeta;
  safeArea?: tLayoutSafeArea;
  version?: boolean;
}
