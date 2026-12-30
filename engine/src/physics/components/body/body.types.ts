export type tBodyType = 'static' | 'kinematic';

export type tBodyResponse = 'stop' | 'slide';

export interface iBody {
  readonly response?: tBodyResponse;
  readonly type: tBodyType;
}
