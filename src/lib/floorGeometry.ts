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
  kind: 'kitchen' | 'wash' | 'entrance';
}

/**
 * EGCO — Anna Nagar East custom floorplan polygon in real-world meters:
 *   A(0, 0)  ── 15.0m ──  B(15, 0)
 *     |                      |
 *   7.5m                   9.5m
 *     |                      |
 *   D(0, 7.5) ─ 15.13m ─  C(15, 9.5)   (angled front facade ~7.59°)
 */
export const FLOOR_CORNERS = {
  A: { x: 0, y: 0 },
  B: { x: 15, y: 0 },
  C: { x: 15, y: 9.5 },
  D: { x: 0, y: 7.5 },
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
  maxX: 15,
  maxY: 9.5,
  padding: 1.0,
} as const;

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

  // Candidate normals
  const n1 = { x: -dy / length, y: dx / length };
  const n2 = { x: dy / length, y: -dx / length };
  // Interior centroid approx (7.5, 4.25)
  const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
  const toCenter = { x: 7.5 - mid.x, y: 4.25 - mid.y };
  const dot = n1.x * toCenter.x + n1.y * toCenter.y;
  const inwardNormal = dot >= 0 ? n1 : n2;

  return { id, start, end, angleDeg: Number(angleDeg.toFixed(2)), inwardNormal, length };
}

export const ARCHITECTURAL_OPENINGS: ArchitecturalOpening[] = [
  {
    id: 'kitchen-bar',
    wallId: 'A-D',
    label: 'Kitchen & Coffee Bar',
    shortLabel: 'Kitchen & Bar',
    t: 0.25,
    width: 2.3,
    kind: 'kitchen',
  },
  {
    id: 'hand-wash',
    wallId: 'A-D',
    label: 'Customer Hand Wash',
    shortLabel: 'Hand Wash',
    t: 0.8,
    width: 1.4,
    kind: 'wash',
  },
  {
    id: 'main-entrance',
    wallId: 'D-C',
    label: 'Main Entrance',
    shortLabel: 'Main Entrance',
    t: 0.5,
    width: 2.2,
    kind: 'entrance',
  },
];

export const INDOOR_COURTYARD_SPLIT_X = 8.95;

export function getPolygonPathD(poly: Point2D[] = FLOOR_POLYGON): string {
  return poly.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ') + ' Z';
}

export function getSplitLineYAtX(x: number): number {
  const t = (x - FLOOR_CORNERS.D.x) / (FLOOR_CORNERS.C.x - FLOOR_CORNERS.D.x);
  return FLOOR_CORNERS.D.y + t * (FLOOR_CORNERS.C.y - FLOOR_CORNERS.D.y);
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
 * Clamps a table center point safely inside the EGCO polygon respecting table half-extents.
 */
export function clampTableInsideFloor(table: Pick<FloorTable, 'x' | 'y' | 'width' | 'depth' | 'rotation' | 'shape'>): Point2D {
  const pad = Math.min(table.width, table.depth) / 2 + 0.18;
  const x = Math.max(FLOOR_CORNERS.A.x + pad, Math.min(FLOOR_CORNERS.B.x - pad, table.x));
  const maxYAtX = getSplitLineYAtX(x) - pad - 0.15;
  const y = Math.max(FLOOR_CORNERS.A.y + pad, Math.min(maxYAtX, table.y));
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

export function alignTableToWall(table: FloorTable, wallId?: WallSegment['id'], margin = 0.22): FloorTable {
  const wall = wallId
    ? WALL_SEGMENTS.find((w) => w.id === wallId) || findNearestWall({ x: table.x, y: table.y }).wall
    : findNearestWall({ x: table.x, y: table.y }).wall;

  const { point: closest } = closestPointOnSegment({ x: table.x, y: table.y }, wall.start, wall.end);
  const offsetDist = table.depth / 2 + margin;
  const candidate = {
    x: closest.x + wall.inwardNormal.x * offsetDist,
    y: closest.y + wall.inwardNormal.y * offsetDist,
  };

  // Clamp along wall nicely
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
    zone: clamped.x >= INDOOR_COURTYARD_SPLIT_X ? 'courtyard' : 'indoor',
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
    const snapThreshold = table.depth / 2 + 0.55;
    if (nearest.dist <= snapThreshold) {
      const offsetDist = table.depth / 2 + 0.2;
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
    zone: clamped.x >= INDOOR_COURTYARD_SPLIT_X ? 'courtyard' : 'indoor',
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
  return `T${String(next).padStart(2, '0')}`;
}

export function createTablePreset(capacity: 2 | 4 | 6 | 8, shape: 'rect' | 'round', existing: FloorTable[]): FloorTable {
  const code = getNextTableCode(existing);
  const sizeByCap: Record<number, { width: number; depth: number }> = {
    2: shape === 'round' ? { width: 1.0, depth: 1.0 } : { width: 1.0, depth: 0.85 },
    4: shape === 'round' ? { width: 1.25, depth: 1.25 } : { width: 1.5, depth: 1.0 },
    6: shape === 'round' ? { width: 1.55, depth: 1.55 } : { width: 2.1, depth: 1.1 },
    8: shape === 'round' ? { width: 1.8, depth: 1.8 } : { width: 2.45, depth: 1.2 },
  };
  const size = sizeByCap[capacity] || { width: 1.4, depth: 1.0 };
  const idx = existing.length;
  const x = snapToGrid(3.5 + ((idx * 1.4) % 8), 0.25);
  const y = snapToGrid(2.5 + (Math.floor(idx / 5) * 1.6) % 4, 0.25);
  return {
    code,
    label: code,
    capacity,
    zone: x >= INDOOR_COURTYARD_SPLIT_X ? 'courtyard' : 'indoor',
    x,
    y,
    width: size.width,
    depth: size.depth,
    rotation: 0,
    shape,
    aligned_wall: null,
    is_locked: false,
    sort_order: idx + 1,
  };
}
