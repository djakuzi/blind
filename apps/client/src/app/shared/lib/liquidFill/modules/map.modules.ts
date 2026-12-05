interface iLiquidFillSource {
  offsetX: number;
  offsetY: number;
  start: number;
  speed: number;
}

interface iLiquidFillMap {
  width: number;
  height: number;
  arrival: Float32Array;
}

const EDGE_WIDTH = 0.01;
const MERGE_WIDTH = 0.14;
const RASTER_SCALE = 3;

function createSources(count: number): iLiquidFillSource[] {
  const firstSource = Math.floor(Math.random() * count);

  return Array.from({ length: count }, (_, index) => ({
    offsetX: 0.16 + Math.random() * 0.68,
    offsetY: 0.16 + Math.random() * 0.68,
    start: index === firstSource ? 0.005 : 0.035 + Math.random() * 0.17,
    speed: 0.8 + Math.random() * 0.4,
  }));
}

function createMap(width: number, height: number, sources: iLiquidFillSource[]): iLiquidFillMap {
  const rows = Math.min(sources.length, Math.max(1, Math.round(Math.sqrt((sources.length * height) / width))));
  const columnsPerRow = Math.floor(sources.length / rows);
  const extraColumns = sources.length % rows;
  const cellHeight = height / rows;
  const shortSide = Math.min(width, height);
  const phase = (sources[0]?.offsetX ?? 0) * Math.PI * 2;
  const warp = shortSide * 0.045;
  let sourceIndex = 0;

  function warpX(x: number, y: number): number {
    return x + warp * (Math.sin((y * 29 + x * 9) / shortSide + phase) + 0.33 * Math.sin((x * 31 - y * 53) / shortSide));
  }

  function warpY(x: number, y: number): number {
    return y + warp * (Math.sin((x * 26 - y * 7) / shortSide - phase) + 0.38 * Math.sin((x * 63 + y * 27) / shortSide));
  }

  const droplets = Array.from({ length: rows }, (_, row) => {
    const columns = columnsPerRow + Number(row < extraColumns);
    const cellWidth = width / columns;
    const rowSources = sources.slice(sourceIndex, sourceIndex + columns);
    sourceIndex += columns;

    return rowSources.map((source, column) => {
      const offsetX = source.offsetX * cellWidth;
      const offsetY = source.offsetY * cellHeight;
      const x = column * cellWidth + offsetX;
      const y = row * cellHeight + offsetY;
      const reach = Math.hypot(Math.max(offsetX, cellWidth - offsetX), Math.max(offsetY, cellHeight - offsetY));

      return {
        x: warpX(x, y),
        y: warpY(x, y),
        start: source.start,
        travelTime: (1 - source.start) / (reach * source.speed),
      };
    });
  }).flat();

  const arrival = new Float32Array(width * height);
  let lastArrival = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const warpedX = warpX(x + 0.5, y + 0.5);
      const warpedY = warpY(x + 0.5, y + 0.5);
      let time = Infinity;

      for (const droplet of droplets) {
        const dx = warpedX - droplet.x;
        const dy = warpedY - droplet.y;
        const dropletTime = droplet.start + Math.sqrt(dx * dx + dy * dy) * droplet.travelTime;
        // Lower the arrival time between approaching edges so a bridge forms and widens.
        const overlap = Math.max(0, MERGE_WIDTH - Math.abs(time - dropletTime));
        time = Math.min(time, dropletTime) - (overlap * overlap) / (4 * MERGE_WIDTH);
      }

      arrival[y * width + x] = Math.max(0, time);
      lastArrival = Math.max(lastArrival, time);
    }
  }

  normalizeArrival(arrival, lastArrival);

  return { width, height, arrival };
}

function createOriginMap(width: number, height: number, originX: number, originY: number): iLiquidFillMap {
  const arrival = new Float32Array(width * height);
  const shortSide = Math.min(width, height);
  let firstArrival = Infinity;
  let lastArrival = 0;

  for (let y = 0; y < height; y++) {
    const dy = y + 0.5 - originY * height;
    // Stretch the drop below its source first. The bias falls away as the pool widens.
    const down = dy < 0 ? dy * 1.12 : dy * (1 - 0.46 * Math.exp((-3 * dy) / shortSide));
    const drift = shortSide * 0.045 * Math.sin((dy * 7) / shortSide);

    for (let x = 0; x < width; x++) {
      const dx = x + 0.5 - originX * width;
      const distance = Math.hypot(dx - drift, down);
      const edge = Math.sin((dx * 24 + dy * 17) / shortSide) + 0.55 * Math.sin((dx * 51 - dy * 35) / shortSide);
      const time = Math.fround(distance + edge * Math.min(distance * 0.16, shortSide * 0.027));
      arrival[y * width + x] = time;
      firstArrival = Math.min(firstArrival, time);
      lastArrival = Math.max(lastArrival, time);
    }
  }

  normalizeArrival(arrival, lastArrival, firstArrival);
  return { width, height, arrival };
}

function normalizeArrival(arrival: Float32Array, lastArrival: number, firstArrival = 0) {
  // Leave enough progress for the last dry pixel to pass through the soft edge.
  const scale = lastArrival > firstArrival ? (1 - EDGE_WIDTH) / (lastArrival - firstArrival) : 0;
  arrival.forEach((time, index) => {
    arrival[index] = (time - firstArrival) * scale;
  });
}

function upscaleMap(map: iLiquidFillMap): iLiquidFillMap {
  const width = map.width * RASTER_SCALE;
  const height = map.height * RASTER_SCALE;
  const arrival = new Float32Array(width * height);
  const columns = Array.from({ length: width }, (_, x) => {
    const sourceX = (x + 0.5) / RASTER_SCALE - 0.5;
    const left = Math.floor(sourceX);
    return {
      left: Math.max(0, left),
      right: Math.min(map.width - 1, Math.ceil(sourceX)),
      weight: sourceX - left,
    };
  });
  let index = 0;

  // Interpolate arrival times before applying the progress threshold to smooth the moving edge.
  for (let y = 0; y < height; y++) {
    const sourceY = (y + 0.5) / RASTER_SCALE - 0.5;
    const y0 = Math.max(0, Math.floor(sourceY));
    const y1 = Math.min(map.height - 1, Math.ceil(sourceY));
    const dy = sourceY - Math.floor(sourceY);
    const row0 = y0 * map.width;
    const row1 = y1 * map.width;

    for (const { left, right, weight } of columns) {
      const top = (map.arrival[row0 + left] ?? 1) * (1 - weight) + (map.arrival[row0 + right] ?? 1) * weight;
      const bottom = (map.arrival[row1 + left] ?? 1) * (1 - weight) + (map.arrival[row1 + right] ?? 1) * weight;
      arrival[index++] = top * (1 - dy) + bottom * dy;
    }
  }

  return { width, height, arrival };
}

function getCoverage(arrival: number, progress: number): number {
  return Math.min(1, Math.max(0, (progress - arrival) / EDGE_WIDTH));
}

export const moduleMap = {
  createSources,
  createMap,
  createOriginMap,
  upscaleMap,
  getCoverage,
};
