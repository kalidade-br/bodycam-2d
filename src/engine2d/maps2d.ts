import type { GameMode } from '../types/multiplayer';

/**
 * Tile types:
 * 0 = Open floor (mud / duckboard / concrete yard)
 * 1 = Trench wall (mud + timber planks)
 * 2 = Sandbag barricade wall
 * 3 = Concrete bunker wall (bullet holes + moss)
 */
export type TileKind = 0 | 1 | 2 | 3;

export interface MapSpawn2D {
  x: number;
  z: number;
  yaw: number; // radians, 0 = +Z, Math.PI/2 = +X
}

export interface WorldProp2D {
  x: number;
  z: number;
  kind:
    | 'crate'
    | 'sandbag_low'
    | 'plate'
    | 'bench'
    | 'barrel'
    | 'barbed_wire'
    | 'ammo_crate'
    | 'stump'
    | 'tank_trap'
    | 'rubble'
    | 'supply_tarp';
  weaponId?: 'ak' | 'glock' | 'sniper' | 'shotgun';
  label?: string;
}

export interface MapDefinition2D {
  id: 'trench' | 'training';
  name: string;
  width: number;
  height: number;
  cellSize: number;
  // Grid offset so grid (col, row) maps cleanly to Babylon world (x, z) for multiplayer parity
  originX: number;
  originZ: number;
  tiles: Uint8Array;
  playerSpawn: MapSpawn2D;
  enemySpawns: MapSpawn2D[];
  allySpawns: MapSpawn2D[];
  zombieSpawns: MapSpawn2D[];
  props: WorldProp2D[];
  floorTheme: 'mud' | 'concrete';
}

function parseAsciiMap(rows: string[]): { width: number; height: number; tiles: Uint8Array } {
  const height = rows.length;
  const width = rows[0]?.length ?? 0;
  const tiles = new Uint8Array(width * height);
  for (let r = 0; r < height; r++) {
    const line = rows[r];
    for (let c = 0; c < width; c++) {
      const ch = line[c] || '#';
      let v: TileKind = 0;
      if (ch === '#') v = 1; // Trench earth + timber
      else if (ch === 'S') v = 2; // Sandbags
      else if (ch === 'B') v = 3; // Concrete bunker
      tiles[r * width + c] = v;
    }
  }
  return { width, height, tiles };
}

/**
 * Trench Battlefield Map — 24x24 cells @ 3.2m per cell (76.8m x 76.8m).
 * Aligned with server.ts DM_SPAWNS (-38..+38m range) so online PvP coordinates stay consistent.
 */
const TRENCH_ROWS = [
  'BBBBBBBBBBBBBBBBBBBBBBBB',
  'B..#...S......S...#....B',
  'B..#..............#..B.B',
  'B..###..SS....SS..#..B.B',
  'B.......#......#.......B',
  'B..S....#..BB..#...SS..B',
  'B..S....#..BB..#.......B',
  'B..###..#......#..###..B',
  'B...........S..........B',
  'B.SS..#...S..S...#..SS.B',
  'B.....#..........#.....B',
  'B..B..#...####...#..B..B',
  'B..B..#..........#..B..B',
  'B.....S..S....S..S.....B',
  'B..###............###..B',
  'B..#...BB..SS..BB...#..B',
  'B..#...B........B...#..B',
  'B..#.......##.......#..B',
  'B..S...#...##...#...S..B',
  'B......#........#......B',
  'B..SS..#..S..S..#..SS..B',
  'B.........#..#.........B',
  'B....S....#..#....S....B',
  'BBBBBBBBBBBBBBBBBBBBBBBB',
];

/**
 * Training Range Map — 20x18 concrete shooting yard with lanes, sandbags, weapon benches & steel plates.
 */
const TRAINING_ROWS = [
  'BBBBBBBBBBBBBBBBBBBB',
  'B..................B',
  'B..S..S..S..S..S...B',
  'B..................B',
  'B..................B',
  'B....#........#....B',
  'B..................B',
  'B..SS....SS....SS..B',
  'B..................B',
  'B..................B',
  'B....SS..SS..SS....B',
  'B..................B',
  'B..#............#..B',
  'B..#..S..S..S...#..B',
  'B..................B',
  'B..BB..........BB..B',
  'B..................B',
  'BBBBBBBBBBBBBBBBBBBB',
];

function createTrenchMap(): MapDefinition2D {
  const parsed = parseAsciiMap(TRENCH_ROWS);
  const cellSize = 3.2;
  const originX = -(parsed.width * cellSize) / 2;
  const originZ = -(parsed.height * cellSize) / 2;

  const cellCenter = (col: number, row: number, yaw = 0): MapSpawn2D => ({
    x: originX + (col + 0.5) * cellSize,
    z: originZ + (row + 0.5) * cellSize,
    yaw,
  });

  return {
    id: 'trench',
    name: 'Campo de Trincheiras',
    width: parsed.width,
    height: parsed.height,
    cellSize,
    originX,
    originZ,
    tiles: parsed.tiles,
    playerSpawn: cellCenter(11.5, 19.2, Math.PI),
    enemySpawns: [
      cellCenter(2.5, 2.5, Math.PI * 0.25),
      cellCenter(6.5, 1.8, 0.1),
      cellCenter(11.5, 2.4, 0),
      cellCenter(16.5, 2.0, -0.15),
      cellCenter(21.5, 3.0, -0.4),
      cellCenter(4.5, 8.2, 0.6),
      cellCenter(19.2, 8.5, -0.6),
      cellCenter(1.6, 12.2, 0.9),
      cellCenter(22.0, 12.2, -0.9),
      cellCenter(8.5, 10.2, 0),
      cellCenter(15.2, 10.2, 0),
      cellCenter(11.8, 13.8, 0),
    ],
    allySpawns: [
      cellCenter(8.5, 19.5, Math.PI),
      cellCenter(15.0, 19.5, Math.PI),
      cellCenter(4.5, 17.5, Math.PI * 0.85),
      cellCenter(19.0, 17.5, -Math.PI * 0.85),
    ],
    zombieSpawns: [
      cellCenter(2.0, 1.8, 0),
      cellCenter(6.0, 1.8, 0),
      cellCenter(12.0, 1.8, 0),
      cellCenter(18.0, 1.8, 0),
      cellCenter(22.0, 1.8, 0),
      cellCenter(1.8, 7.5, 1.1),
      cellCenter(22.0, 7.5, -1.1),
      cellCenter(1.8, 13.5, 1.4),
      cellCenter(22.0, 13.5, -1.4),
      cellCenter(5.0, 4.2, 0.2),
      cellCenter(18.5, 4.2, -0.2),
      cellCenter(11.5, 8.8, 0),
    ],
    props: [
      // Firing line / spawn staging bunker props
      { x: originX + 10.4 * cellSize, z: originZ + 17.6 * cellSize, kind: 'ammo_crate' },
      { x: originX + 13.6 * cellSize, z: originZ + 17.4 * cellSize, kind: 'barrel' },
      { x: originX + 8.6 * cellSize, z: originZ + 19.6 * cellSize, kind: 'supply_tarp' },
      { x: originX + 15.2 * cellSize, z: originZ + 19.4 * cellSize, kind: 'sandbag_low' },
      // Mid-trench corridors & flank cover
      { x: originX + 7.2 * cellSize, z: originZ + 12.6 * cellSize, kind: 'crate' },
      { x: originX + 16.5 * cellSize, z: originZ + 12.6 * cellSize, kind: 'barrel' },
      { x: originX + 11.8 * cellSize, z: originZ + 7.2 * cellSize, kind: 'supply_tarp' },
      { x: originX + 10.2 * cellSize, z: originZ + 13.2 * cellSize, kind: 'rubble' },
      { x: originX + 13.8 * cellSize, z: originZ + 13.2 * cellSize, kind: 'rubble' },
      // Barbed wire entanglements along no-man's-land flanks
      { x: originX + 5.2 * cellSize, z: originZ + 10.2 * cellSize, kind: 'barbed_wire' },
      { x: originX + 18.8 * cellSize, z: originZ + 10.2 * cellSize, kind: 'barbed_wire' },
      { x: originX + 5.4 * cellSize, z: originZ + 5.4 * cellSize, kind: 'barbed_wire' },
      { x: originX + 18.6 * cellSize, z: originZ + 5.4 * cellSize, kind: 'barbed_wire' },
      // Shattered blasted tree stumps & concrete dragon's teeth
      { x: originX + 2.2 * cellSize, z: originZ + 6.5 * cellSize, kind: 'stump' },
      { x: originX + 21.8 * cellSize, z: originZ + 6.5 * cellSize, kind: 'stump' },
      { x: originX + 9.2 * cellSize, z: originZ + 4.8 * cellSize, kind: 'tank_trap' },
      { x: originX + 14.8 * cellSize, z: originZ + 4.8 * cellSize, kind: 'tank_trap' },
      { x: originX + 11.8 * cellSize, z: originZ + 16.2 * cellSize, kind: 'tank_trap' },
      { x: originX + 4.5 * cellSize, z: originZ + 16.5 * cellSize, kind: 'sandbag_low' },
      { x: originX + 19.5 * cellSize, z: originZ + 16.5 * cellSize, kind: 'sandbag_low' },
      { x: originX + 12.2 * cellSize, z: originZ + 2.6 * cellSize, kind: 'ammo_crate' },
      { x: originX + 7.5 * cellSize, z: originZ + 2.8 * cellSize, kind: 'rubble' },
      { x: originX + 16.5 * cellSize, z: originZ + 2.8 * cellSize, kind: 'rubble' },
      { x: originX + 2.2 * cellSize, z: originZ + 15.2 * cellSize, kind: 'stump' },
      { x: originX + 21.8 * cellSize, z: originZ + 15.2 * cellSize, kind: 'stump' },
    ],
    floorTheme: 'mud',
  };
}

function createTrainingMap(): MapDefinition2D {
  const parsed = parseAsciiMap(TRAINING_ROWS);
  const cellSize = 3.0;
  const originX = -(parsed.width * cellSize) / 2;
  const originZ = -(parsed.height * cellSize) / 2;

  const cellCenter = (col: number, row: number, yaw = 0): MapSpawn2D => ({
    x: originX + (col + 0.5) * cellSize,
    z: originZ + (row + 0.5) * cellSize,
    yaw,
  });

  return {
    id: 'training',
    name: 'Estande de Treinamento',
    width: parsed.width,
    height: parsed.height,
    cellSize,
    originX,
    originZ,
    tiles: parsed.tiles,
    playerSpawn: cellCenter(9.5, 15.2, Math.PI),
    enemySpawns: [
      cellCenter(4.5, 3.8, 0),
      cellCenter(7.5, 3.8, 0),
      cellCenter(10.5, 3.8, 0),
      cellCenter(13.5, 3.8, 0),
      cellCenter(6.0, 6.2, 0),
      cellCenter(12.5, 6.2, 0),
    ],
    allySpawns: [],
    zombieSpawns: [],
    props: [
      // Weapon pickup benches near firing line
      {
        x: originX + 6.8 * cellSize,
        z: originZ + 14.2 * cellSize,
        kind: 'bench',
        weaponId: 'ak',
        label: 'AK-74',
      },
      {
        x: originX + 8.6 * cellSize,
        z: originZ + 14.2 * cellSize,
        kind: 'bench',
        weaponId: 'glock',
        label: 'Glock 19',
      },
      {
        x: originX + 10.4 * cellSize,
        z: originZ + 14.2 * cellSize,
        kind: 'bench',
        weaponId: 'sniper',
        label: 'M24 Sniper',
      },
      {
        x: originX + 12.2 * cellSize,
        z: originZ + 14.2 * cellSize,
        kind: 'bench',
        weaponId: 'shotgun',
        label: 'Remington 870',
      },
      // Steel target plates at 15m, 25m, 35m lanes
      { x: originX + 4.0 * cellSize, z: originZ + 1.8 * cellSize, kind: 'plate', label: '35m' },
      { x: originX + 7.2 * cellSize, z: originZ + 1.8 * cellSize, kind: 'plate', label: '35m' },
      { x: originX + 10.0 * cellSize, z: originZ + 1.8 * cellSize, kind: 'plate', label: '35m' },
      { x: originX + 13.0 * cellSize, z: originZ + 1.8 * cellSize, kind: 'plate', label: '35m' },
      { x: originX + 16.0 * cellSize, z: originZ + 1.8 * cellSize, kind: 'plate', label: '35m' },
      { x: originX + 5.5 * cellSize, z: originZ + 8.5 * cellSize, kind: 'plate', label: '20m' },
      { x: originX + 10.0 * cellSize, z: originZ + 8.5 * cellSize, kind: 'plate', label: '20m' },
      { x: originX + 14.5 * cellSize, z: originZ + 8.5 * cellSize, kind: 'plate', label: '20m' },
    ],
    floorTheme: 'concrete',
  };
}

export function getMapForGameMode(gameMode: GameMode): MapDefinition2D {
  return gameMode === 'training' ? createTrainingMap() : createTrenchMap();
}

export function getTileAtWorld(map: MapDefinition2D, x: number, z: number): number {
  const col = Math.floor((x - map.originX) / map.cellSize);
  const row = Math.floor((z - map.originZ) / map.cellSize);
  if (col < 0 || row < 0 || col >= map.width || row >= map.height) return 3;
  return map.tiles[row * map.width + col];
}

export function isWallAtWorld(map: MapDefinition2D, x: number, z: number): boolean {
  return getTileAtWorld(map, x, z) !== 0;
}

export function isPositionWalkable(
  map: MapDefinition2D,
  x: number,
  z: number,
  radius = 0.42
): boolean {
  if (isWallAtWorld(map, x - radius, z - radius)) return false;
  if (isWallAtWorld(map, x + radius, z - radius)) return false;
  if (isWallAtWorld(map, x - radius, z + radius)) return false;
  if (isWallAtWorld(map, x + radius, z + radius)) return false;
  return true;
}

export function resolveCircleWallCollision(
  map: MapDefinition2D,
  x: number,
  z: number,
  radius = 0.42
): { x: number; z: number } {
  let nx = x;
  let nz = z;
  const minCol = Math.max(0, Math.floor((nx - radius - map.originX) / map.cellSize));
  const maxCol = Math.min(map.width - 1, Math.floor((nx + radius - map.originX) / map.cellSize));
  const minRow = Math.max(0, Math.floor((nz - radius - map.originZ) / map.cellSize));
  const maxRow = Math.min(map.height - 1, Math.floor((nz + radius - map.originZ) / map.cellSize));

  for (let row = minRow; row <= maxRow; row++) {
    for (let col = minCol; col <= maxCol; col++) {
      if (map.tiles[row * map.width + col] === 0) continue;
      const boxMinX = map.originX + col * map.cellSize;
      const boxMaxX = boxMinX + map.cellSize;
      const boxMinZ = map.originZ + row * map.cellSize;
      const boxMaxZ = boxMinZ + map.cellSize;

      const closestX = Math.max(boxMinX, Math.min(nx, boxMaxX));
      const closestZ = Math.max(boxMinZ, Math.min(nz, boxMaxZ));
      const dx = nx - closestX;
      const dz = nz - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < radius * radius) {
        if (distSq > 0.00001) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist;
          nx += (dx / dist) * push;
          nz += (dz / dist) * push;
        } else {
          // Inside cell — push out to nearest edge
          const dl = Math.abs(nx - boxMinX);
          const dr = Math.abs(boxMaxX - nx);
          const dt = Math.abs(nz - boxMinZ);
          const db = Math.abs(boxMaxZ - nz);
          const m = Math.min(dl, dr, dt, db);
          if (m === dl) nx = boxMinX - radius;
          else if (m === dr) nx = boxMaxX + radius;
          else if (m === dt) nz = boxMinZ - radius;
          else nz = boxMaxZ + radius;
        }
      }
    }
  }
  return { x: nx, z: nz };
}

export function castLineOfSight2D(
  map: MapDefinition2D,
  x0: number,
  z0: number,
  x1: number,
  z1: number
): boolean {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const dist = Math.hypot(dx, dz);
  if (dist < 0.1) return true;
  const steps = Math.ceil(dist / 0.45);
  const inv = 1 / steps;
  for (let i = 1; i < steps; i++) {
    const t = i * inv;
    if (isWallAtWorld(map, x0 + dx * t, z0 + dz * t)) {
      return false;
    }
  }
  return true;
}

/**
 * Deterministic spatial hash for varied photographic wall textures (avoids repetitive tiles).
 * Returns 0..3 matching trench_world_atlas_v2 top row:
 * 0 = wet mud + timber + roots, 1 = dry cracked clay + craters,
 * 2 = rusted corrugated iron + mossy bunker, 3 = wet sandbags + barbed wire.
 */
export function getWallVariantAtCell(col: number, row: number, baseTile: number): 0 | 1 | 2 | 3 {
  if (baseTile === 2) return 3; // Sandbag tiles always use sandbag + barbed wire photo
  if (baseTile === 3) return 2; // Bunker concrete always uses corrugated iron + concrete photo
  const h = Math.abs((col * 73856093) ^ (row * 19349663)) % 10;
  return h < 6 ? 0 : h < 8 ? 1 : 2;
}

/**
 * Deterministic floor material picker per trench cell:
 * 0 = wet duckboard wooden walkway planks
 * 1 = deep mud with standing reflective rainwater puddles
 * 2 = artillery crater mud + gray rubble + splinters
 * 3 = dry packed brown dirt + dead grass
 */
export function getFloorVariantAtCell(
  map: MapDefinition2D,
  col: number,
  row: number
): 0 | 1 | 2 | 3 {
  if (map.floorTheme === 'concrete') return 3;
  // Center communication trench walkway gets wooden duckboards
  if (col >= 10 && col <= 13 && row >= 12 && row <= 22) return 0;
  if (row >= 12 && row <= 13 && col >= 5 && col <= 18) return 0;
  const h = Math.abs((col * 374761393) ^ (row * 668265263)) % 12;
  if (h < 2) return 0;
  if (h < 6) return 1;
  if (h < 9) return 2;
  return 3;
}

