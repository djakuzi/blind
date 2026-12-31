export function getSandboxPalette() {
  const style = getComputedStyle(document.documentElement);

  return {
    red: style.getPropertyValue('--app-color-blind-red').trim(),
    white: style.getPropertyValue('--app-color-blind-white').trim(),
    black: style.getPropertyValue('--app-color-blind-black').trim(),
    blue: style.getPropertyValue('--app-color-info').trim(),
    amber: style.getPropertyValue('--app-color-warning').trim(),
  };
}

export type tSandboxPalette = ReturnType<typeof getSandboxPalette>;
