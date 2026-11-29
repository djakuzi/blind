const DIRECTIONS = {
  Up: 'up',
  Down: 'down',
  Left: 'left',
  Right: 'right',
} as const;

export type tInputNavigationDirection = (typeof DIRECTIONS)[keyof typeof DIRECTIONS];

function combine(...directions: tInputNavigationDirection[]): string {
  return [...new Set(directions)].join(' ');
}

export const InputNavigation = {
  ...DIRECTIONS,
  None: '',
  Horizontal: combine(DIRECTIONS.Left, DIRECTIONS.Right),
  Vertical: combine(DIRECTIONS.Up, DIRECTIONS.Down),
  All: combine(DIRECTIONS.Up, DIRECTIONS.Down, DIRECTIONS.Left, DIRECTIONS.Right),
  combine,
} as const;
