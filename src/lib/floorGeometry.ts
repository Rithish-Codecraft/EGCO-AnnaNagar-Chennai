import type { FloorTable } from '../types';

export interface Point2D {
  x: number;
  y: number;
}

export interface WallSegment {
  id: 'A-B' | 'B-C' | 'D-C' | 'A-D';
  start: Point2D;
  end: Point2D;
  angleDeg: number;
  inwardNormal: Point2D;
  length: number;
}

export interface ArchitecturalOpening {
  id: string;
  wallId: WallSegment['id'];
  label: string;
  shortLabel: string;
  /** Center position along wall from start (0..1) */
  t: number;
  /** Width of opening in meters */
  width: number;
  kind: 'kitchen' | 'back_door' | 'entrance';
}

/**
 * EGCO — Anna Nagar East real-world floorplan (rotated 90° left): 8m × (3m Outdoor + 5m Indoor)
 * Flanked by full-length 1m Back Pathway (left) and 1m Front Pathway (right).
 * Solid full-width dividing wall at y = 3.0m — NO direct indoor ↔ outdoor passage.
 *
 *   [-1,0]      A(0,0) ──────────────── Outdoor (8m × 3m) ──────────────── B(8,0)      [9,0]
 *    Back         |                                                          |        Front
 *   Pathway     (open)                                                     (open)    Pathway
 *    (1m)         |                                                          |         (1m)
 *    full       A'(0,3) ════════════════ SOLID WALL (no door) ════════════ B'(8,3)     full
 *   length        |                                                          |        length
 *     │       [Back Door                 8m × 5m INDOOR                 [Main Entrance   │
 *     │        @ 0,5.5]                                                  @ 8,5.5]        │
 *     │           |                                    ┌──────────────┐      |           │
 *     │           |                                    │   Counter    │      |           │
 *     │           |                                    │ 3.15 × 1.75m │      |           │
 *   [-1,8]      D(0,8) ──────────── [Kitchen Entrance @ 4,8] ───────────── C(8,8)      [9,8]
 */
export const FLOOR_CORNERS = {
  A: { x: 0, y: 0 },
  B: { x: 8, y: 0 },
  C: { x: 8, y: 8 },
  D: { x: 0, y: 8 },
} as const;

export const FLOOR_POLYGON: Point2D[] = [
  FLOOR_CORNERS.A,
  FLOOR_CORNERS.B,
  FLOOR_CORNERS.C,
  FLOOR_CORNERS.D,
];

export const FLOOR_BOUNDS = {
  minX: 0,
  minY: 0,
  maxX: 8,
  maxY: 8,
  padding: 0.9,
} as const;

/** Horizontal solid wall split: y < 3.0 is Outdoor (top 8m × 3m), y >= 3.0 is Indoor (bottom 8m × 5m). */
export const INDOOR_OUTDOOR_SPLIT_Y = 3.0;

/** Full-length 1m exterior walkways connecting Front/Back Indoor doors to Outdoor seating. */
export const PATHWAY_WIDTH = 1.0;

export const BACK_PATHWAY_RECT = {
  x: -PATHWAY_WIDTH,
  y: 0,
  width: PATHWAY_WIDTH,
  height: FLOOR_BOUNDS.maxY,
} as const;

export const FRONT_PATHWAY_RECT = {
  x: FLOOR_BOUNDS.maxX,
  y: 0,
  width: PATHWAY_WIDTH,
  height: FLOOR_BOUNDS.maxY,
} as const;

/**
 * Rectangular counter (3.15m × 1.75m) in bottom-right corner between Kitchen Entrance (4, 8) and Main Entrance (8, 5.5)
 */
export const COUNTER_RECT = {
  x: 4.85,
  y: 6.25,
  width: 3.15,
  height: 1.75,
} as const;

export const COUNTER_POLYGON: Point2D[] = [
  { x: 4.85, y: 6.25 },
  { x: 8, y: 6.25 },
  { x: 8, y: 8 },
  { x: 4.85, y: 8 },
];

export const COUNTER_LABEL_POS: Point2D = { x: 6.425, y: 7.125 };

export const WALL_SEGMENTS: WallSegment[] = [
  makeWall('A-B', FLOOR_CORNERS.A, FLOOR_CORNERS.B),
  makeWall('B-C', FLOOR_CORNERS.B, FLOOR_CORNERS.C),
  makeWall('D-C', FLOOR_CORNERS.D, FLOOR_CORNERS.C),
  makeWall('A-D', FLOOR_CORNERS.A, FLOOR_CORNERS.D),
];

function makeWall(id: WallSegment['id'], start: Point2D, end: Point2D): WallSegment {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy);
  let angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (angleDeg < 0) angleDeg += 180;
  if (angleDeg >= 180) angleDeg -= 180;

  const n1 = { x: -dy / length, y: dx / length };
  const n2 = { x: dy / length, y: -dx / length };
  const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
  const toCenter = { x: 4 - mid.x, y: 4 - mid.y };
  const dot = n1.x * toCenter.x + n1.y * toCenter.y;
  const inwardNormal = dot >= 0 ? n1 : n2;

  return { id, start, end, angleDeg: Number(angleDeg.toFixed(2)), inwardNormal, length };
}

export const ARCHITECTURAL_OPENINGS: ArchitecturalOpening[] = [
  {
    id: 'back-door',
    wallId: 'A-D',
    label: 'Back Door',
    shortLabel: 'Back Door',
    t: 5.5 / 8,
    width: 1.2,
    kind: 'back_door',
  },
  {
    id: 'front-entrance',
    wallId: 'B-C',
    label: 'Main Entrance',
    shortLabel: 'Main Entrance',
    t: 5.5 / 8,
    width: 1.4,
    kind: 'entrance',
  },
  {
    id: 'kitchen-entrance',
    wallId: 'D-C',
    label: 'Kitchen Entrance',
    shortLabel: 'Kitchen Entrance',
    t: 0.5,
    width: 1.3,
    kind: 'kitchen',
  },
];

export function getPolygonPathD(poly: Point2D[] = FLOOR_POLYGON): string {
  return poly.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ') + ' Z';
}

export function getSplitLineYAtX(_x: number): number {
  return FLOOR_CORNERS.D.y;
}

export function snapToGrid(value: number, step = 0.25): number {
  return Math.round(value / step) * step;
}

export function isPointInPolygon(p: Point2D, poly: Point2D[] = FLOOR_POLYGON): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect = yi > p.y !== yj > p.y && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function closestPointOnSegment(p: Point2D, a: Point2D, b: Point2D): { point: Point2D; dist: number; t: number } {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return { point: a, dist: Math.hypot(p.x - a.x, p.y - a.y), t: 0 };
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq));
  const proj = { x: a.x + t * dx, y: a.y + t * dy };
  return { point: proj, dist: Math.hypot(p.x - proj.x, p.y - proj.y), t };
}

export function getTableEffectiveRadius(table: Pick<FloorTable, 'width' | 'depth' | 'shape'>): number {
  if (table.shape === 'round') return Math.max(table.width, table.depth) / 2;
  return Math.hypot(table.width, table.depth) / 2;
}

/**
 * Clamps a table center point safely inside the 8m × 8m shop rectangle
 * and pushes it outside the bottom-right rectangular counter zone (3.15m × 1.75m) if it overlaps.
 */
export function clampTableInsideFloor(
  table: Pick<FloorTable, 'x' | 'y' | 'width' | 'depth' | 'rotation' | 'shape'>
): Point2D {
  const pad = Math.min(table.width, table.depth) / 2 + 0.12;
  let x = Math.max(FLOOR_CORNERS.A.x + pad, Math.min(FLOOR_CORNERS.B.x - pad, table.x));
  let y = Math.max(FLOOR_CORNERS.A.y + pad, Math.min(FLOOR_CORNERS.D.y - pad, table.y));

  // Keep tables outside the bottom-right rectangular counter [4.85, 8] × [6.25, 8]
  const clearance = pad + 0.1;
  const minCounterX = COUNTER_RECT.x - clearance;
  const minCounterY = COUNTER_RECT.y - clearance;
  if (x > minCounterX && y > minCounterY) {
    const pushLeft = x - minCounterX;
    const pushUp = y - minCounterY;
    if (pushLeft <= pushUp) {
      x = Math.max(FLOOR_CORNERS.A.x + pad, minCounterX);
    } else {
      y = Math.max(FLOOR_CORNERS.A.y + pad, minCounterY);
    }
  }

  // Keep tables clear of the solid Indoor / Outdoor dividing wall at y = INDOOR_OUTDOOR_SPLIT_Y
  if (Math.abs(y - INDOOR_OUTDOOR_SPLIT_Y) < pad) {
    y =
      y < INDOOR_OUTDOOR_SPLIT_Y
        ? Math.max(FLOOR_CORNERS.A.y + pad, INDOOR_OUTDOOR_SPLIT_Y - pad)
        : Math.min(FLOOR_CORNERS.D.y - pad, INDOOR_OUTDOOR_SPLIT_Y + pad);
  }

  return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
}

/**
 * Finds the nearest wall to a table center and returns exact snapped center + wall alignment angle.
 */
export function findNearestWall(point: Point2D): {
  wall: WallSegment;
  closest: Point2D;
  dist: number;
  t: number;
} {
  let best = {
    wall: WALL_SEGMENTS[0],
    closest: { x: point.x, y: 0 },
    dist: Infinity,
    t: 0,
  };
  for (const wall of WALL_SEGMENTS) {
    const res = closestPointOnSegment(point, wall.start, wall.end);
    if (res.dist < best.dist) {
      best = { wall, closest: res.point, dist: res.dist, t: res.t };
    }
  }
  return best;
}

export function alignTableToWall(table: FloorTable, wallId?: WallSegment['id'], margin = 0.16): FloorTable {
  const wall = wallId
    ? WALL_SEGMENTS.find((w) => w.id === wallId) || findNearestWall({ x: table.x, y: table.y }).wall
    : findNearestWall({ x: table.x, y: table.y }).wall;

  const { point: closest } = closestPointOnSegment({ x: table.x, y: table.y }, wall.start, wall.end);
  const offsetDist = table.depth / 2 + margin;
  const candidate = {
    x: closest.x + wall.inwardNormal.x * offsetDist,
    y: closest.y + wall.inwardNormal.y * offsetDist,
  };

  const clamped = clampTableInsideFloor({
    ...table,
    x: candidate.x,
    y: candidate.y,
    rotation: wall.angleDeg,
  });

  return {
    ...table,
    x: clamped.x,
    y: clamped.y,
    rotation: wall.angleDeg,
    aligned_wall: wall.id,
    zone: clamped.y < INDOOR_OUTDOOR_SPLIT_Y ? 'courtyard' : 'indoor',
  };
}

/**
 * Applies optional grid snapping and magnetic wall snapping during pointer drag.
 */
export function snapTablePosition(
  table: FloorTable,
  targetX: number,
  targetY: number,
  options: { gridSnap: boolean; wallSnap: boolean }
): FloorTable {
  let x = options.gridSnap ? snapToGrid(targetX, 0.25) : targetX;
  let y = options.gridSnap ? snapToGrid(targetY, 0.25) : targetY;
  let rotation = table.rotation;
  let aligned_wall: string | null = null;

  if (options.wallSnap) {
    const nearest = findNearestWall({ x, y });
    const snapThreshold = table.depth / 2 + 0.42;
    if (nearest.dist <= snapThreshold) {
      const offsetDist = table.depth / 2 + 0.16;
      x = nearest.closest.x + nearest.wall.inwardNormal.x * offsetDist;
      y = nearest.closest.y + nearest.wall.inwardNormal.y * offsetDist;
      rotation = nearest.wall.angleDeg;
      aligned_wall = nearest.wall.id;
    }
  }

  const clamped = clampTableInsideFloor({ ...table, x, y, rotation });
  return {
    ...table,
    x: clamped.x,
    y: clamped.y,
    rotation,
    aligned_wall,
    zone: clamped.y < INDOOR_OUTDOOR_SPLIT_Y ? 'courtyard' : 'indoor',
  };
}

export function getOpeningCoords(opening: ArchitecturalOpening): {
  p1: Point2D;
  p2: Point2D;
  center: Point2D;
  angleDeg: number;
  inwardNormal: Point2D;
} {
  const wall = WALL_SEGMENTS.find((w) => w.id === opening.wallId)!;
  const dx = wall.end.x - wall.start.x;
  const dy = wall.end.y - wall.start.y;
  const ux = dx / wall.length;
  const uy = dy / wall.length;
  const center = {
    x: wall.start.x + dx * opening.t,
    y: wall.start.y + dy * opening.t,
  };
  const half = opening.width / 2;
  return {
    p1: { x: center.x - ux * half, y: center.y - uy * half },
    p2: { x: center.x + ux * half, y: center.y + uy * half },
    center,
    angleDeg: wall.angleDeg,
    inwardNormal: wall.inwardNormal,
  };
}

export function getNextTableCode(existing: FloorTable[]): string {
  const nums = existing
    .map((t) => parseInt(t.code.replace(/[^0-9]/g, ''), 10))
    .filter((n) => !Number.isNaN(n));
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return String(next);
}

const ROTATED_WALL_MAP: Record<string, WallSegment['id']> = {
  'A-B': 'A-D',
  'A-D': 'D-C',
  'D-C': 'B-C',
  'B-C': 'A-B',
};

/**
 * Rotates a single table 90° counter-clockwise (left) around the 8m × 8m floor center:
 * (x', y') = (y, 8 - x).
 */
export function rotateTable90Left(t: FloorTable): FloorTable {
  const nx = t.y;
  const ny = FLOOR_BOUNDS.maxX - t.x;
  const rotation = Number((((t.rotation - 90) % 180) + 180) % 180);
  const clamped = clampTableInsideFloor({ ...t, x: nx, y: ny, rotation });
  return {
    ...t,
    x: clamped.x,
    y: clamped.y,
    rotation,
    aligned_wall: t.aligned_wall ? ROTATED_WALL_MAP[t.aligned_wall] || null : null,
    zone: clamped.y < INDOOR_OUTDOOR_SPLIT_Y ? 'courtyard' : 'indoor',
  };
}

/**
 * Renumbers tables sequentially from 1 to N (indoor first, then outdoor; top-to-bottom, left-to-right).
 */
export function renumberTablesSequential(tables: FloorTable[]): FloorTable[] {
  const sorted = [...tables].sort((a, b) => {
    const zoneRank = (z: FloorTable['zone']) => (z === 'indoor' ? 0 : 1);
    const zd = zoneRank(a.zone) - zoneRank(b.zone);
    if (zd !== 0) return zd;
    const rowA = Math.round(a.y * 2);
    const rowB = Math.round(b.y * 2);
    if (rowA !== rowB) return rowA - rowB;
    return a.x - b.x;
  });
  return sorted.map((t, idx) => {
    const num = String(idx + 1);
    return {
      ...t,
      code: num,
      label: num,
      sort_order: idx + 1,
    };
  });
}

export function createTablePreset(capacity: 2 | 4 | 6 | 8, shape: 'rect' | 'round', existing: FloorTable[]): FloorTable {
  const code = getNextTableCode(existing);
  const sizeByCap: Record<number, { width: number; depth: number }> = {
    2: shape === 'round' ? { width: 0.75, depth: 0.75 } : { width: 0.8, depth: 0.7 },
    4: shape === 'round' ? { width: 0.95, depth: 0.95 } : { width: 0.9, depth: 0.9 },
    6: shape === 'round' ? { width: 1.2, depth: 1.2 } : { width: 1.55, depth: 0.8 },
    8: shape === 'round' ? { width: 1.4, depth: 1.4 } : { width: 1.9, depth: 0.85 },
  };
  const size = sizeByCap[capacity] || { width: 0.9, depth: 0.9 };
  const idx = existing.length;
  const rawX = snapToGrid(1.2 + ((idx * 1.15) % 5.5), 0.25);
  const rawY = snapToGrid(1.5 + ((Math.floor(idx / 5) * 1.35) % 4.5), 0.25);
  const clamped = clampTableInsideFloor({
    x: rawX,
    y: rawY,
    width: size.width,
    depth: size.depth,
    rotation: 0,
    shape,
  });

  return {
    code,
    label: code,
    capacity,
    zone: clamped.y < INDOOR_OUTDOOR_SPLIT_Y ? 'courtyard' : 'indoor',
    x: clamped.x,
    y: clamped.y,
    width: size.width,
    depth: size.depth,
    rotation: 0,
    shape,
    aligned_wall: null,
    is_locked: false,
    sort_order: idx + 1,
  };
}
