interface iLiquidFillEdgeLighting {
  indices: Uint32Array;
  intensities: Uint8Array;
}

function createEdgeLighting(width: number, height: number, arrival: Float32Array): iLiquidFillEdgeLighting {
  const indices = new Uint32Array(arrival.length);
  const intensities = new Uint8Array(arrival.length);
  const shortSide = Math.min(width, height);
  let count = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      const time = arrival[index] ?? 1;
      const dx = (arrival[x + 1 < width ? index + 1 : index] ?? time) - (arrival[x > 0 ? index - 1 : index] ?? time);
      const dy = (arrival[y + 1 < height ? index + width : index] ?? time) - (arrival[y > 0 ? index - width : index] ?? time);
      const length = Math.sqrt(dx * dx + dy * dy);
      if (length === 0) {
        continue;
      }

      // The outward normal points towards later arrival times.
      const facing = -(dx * 0.56 + dy * 0.83) / length;
      const light = Math.min(1, (facing + 0.14) / 1.14);
      if (light <= 0.04) {
        continue;
      }

      const patches = Math.sin((x * 41 + y * 23) / shortSide) + 0.55 * Math.sin((x * 19 - y * 61) / shortSide);
      const intensity = light * Math.min(1, Math.max(0, (patches + 0.55) / 1.6));
      if (intensity > 0.04) {
        indices[count] = index;
        intensities[count] = Math.round(intensity * 255);
        count++;
      }
    }
  }

  return { indices: indices.slice(0, count), intensities: intensities.slice(0, count) };
}

function paintEdge(
  pixels: Uint8ClampedArray,
  arrival: Float32Array,
  lighting: iLiquidFillEdgeLighting,
  progress: number,
  color: readonly [red: number, green: number, blue: number],
) {
  const [red, green, blue] = color;
  const { indices, intensities } = lighting;
  const fade = (Math.min(1, progress / 0.08, (1 - progress) / 0.14) * 0.65) / 255;
  let sample = 0;

  for (const index of indices) {
    const intensity = intensities[sample++] ?? 0;
    const depth = progress - (arrival[index] ?? 1);
    if (depth <= 0 || depth >= 0.024) {
      continue;
    }

    const band = Math.min(1, depth / 0.007, (0.024 - depth) / 0.014);
    const mix = band * fade * intensity;
    const offset = index * 4;
    const baseRed = pixels[offset] ?? 0;
    const baseGreen = pixels[offset + 1] ?? 0;
    const baseBlue = pixels[offset + 2] ?? 0;
    pixels[offset] = baseRed + (red - baseRed) * mix;
    pixels[offset + 1] = baseGreen + (green - baseGreen) * mix;
    pixels[offset + 2] = baseBlue + (blue - baseBlue) * mix;
  }
}

export const moduleEdge = {
  createEdgeLighting,
  paintEdge,
};
