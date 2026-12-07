declare const componentKey: unique symbol;
declare const componentData: unique symbol;

export interface iComponentKey {
  readonly name: string;
  readonly [componentKey]: true;
}

export interface iComponent<T extends object> extends iComponentKey {
  readonly [componentData]: (data: T) => T;
}
