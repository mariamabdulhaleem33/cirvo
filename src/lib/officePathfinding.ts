import { OFFICE_WORLD } from "@/constants/dashboard/virtualOfficeScene";
import {
  doorAnchor,
  isWalkable,
  PLAYER_RADIUS,
  roomAt,
} from "@/lib/officeWalk";

/**
 * Grid A* pathfinding over the office walkable space, with greedy
 * line-of-sight smoothing so paths look natural around furniture
 * and always route through doors.
 */

const CELL = 32;
const COLS = Math.ceil(OFFICE_WORLD.w / CELL);
const ROWS = Math.ceil(OFFICE_WORLD.h / CELL);
const GRID_RADIUS = PLAYER_RADIUS;

let walkGrid: boolean[] | null = null;

export function resetPathGrid() {
  walkGrid = null;
}

function buildGrid(): boolean[] {
  if (walkGrid) return walkGrid;
  walkGrid = new Array(COLS * ROWS).fill(false);
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const cx = col * CELL + CELL / 2;
      const cy = row * CELL + CELL / 2;
      walkGrid[row * COLS + col] =
        isWalkable(cx, cy, GRID_RADIUS) || isWalkable(cx, cy, 8);
    }
  }
  return walkGrid;
}

function cellOf(x: number, y: number) {
  return {
    col: Math.max(0, Math.min(COLS - 1, Math.floor(x / CELL))),
    row: Math.max(0, Math.min(ROWS - 1, Math.floor(y / CELL))),
  };
}

function nearestWalkable(x: number, y: number) {
  const grid = buildGrid();
  const { col, row } = cellOf(x, y);
  if (grid[row * COLS + col]) return { col, row };
  for (let r = 1; r <= 10; r++) {
    for (let dr = -r; dr <= r; dr++) {
      for (let dc = -r; dc <= r; dc++) {
        if (Math.max(Math.abs(dr), Math.abs(dc)) !== r) continue;
        const nr = row + dr;
        const nc = col + dc;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
        if (grid[nr * COLS + nc]) return { col: nc, row: nr };
      }
    }
  }
  return { col, row };
}

/** Straight-line walkability test (sampled). */
/**
 * Nearest point that the avatar (full PLAYER_RADIUS) can actually stand on.
 * Grid cells are marked walkable leniently (radius 8 fallback) so narrow
 * doors stay connected, which means a snapped goal cell can be unstandable
 * at full radius — this spiral finds a truly standable target instead.
 */
function nearestStandable(x: number, y: number) {
  if (isWalkable(x, y, GRID_RADIUS)) return { x, y };
  for (let r = 4; r <= 128; r += 4) {
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      const px = x + Math.cos(ang) * r;
      const py = y + Math.sin(ang) * r;
      if (isWalkable(px, py, GRID_RADIUS)) return { x: px, y: py };
    }
  }
  return null;
}

function lineWalkable(x1: number, y1: number, x2: number, y2: number) {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const steps = Math.max(2, Math.ceil(dist / 8));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    if (!isWalkable(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, GRID_RADIUS)) {
      return false;
    }
  }
  return true;
}

const DIRS = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, Math.SQRT2],
  [1, -1, Math.SQRT2],
  [-1, 1, Math.SQRT2],
  [-1, -1, Math.SQRT2],
] as const;

function runAStar(
  sx: number,
  sy: number,
  tx: number,
  ty: number,
): { x: number; y: number }[] | null {
  // Normalize the target: land exactly on it when standable, otherwise aim
  // for the nearest standable point (never an unstandable snapped cell).
  const goalPt = nearestStandable(tx, ty);
  if (!goalPt) return null;
  tx = goalPt.x;
  ty = goalPt.y;

  if (lineWalkable(sx, sy, tx, ty)) return [{ x: tx, y: ty }];

  const grid = buildGrid();
  const start = nearestWalkable(sx, sy);
  const goal = nearestWalkable(tx, ty);
  const startIdx = start.row * COLS + start.col;
  const goalIdx = goal.row * COLS + goal.col;
  if (startIdx === goalIdx) {
    return isWalkable(tx, ty, GRID_RADIUS) ? [{ x: tx, y: ty }] : null;
  }

  const gScore = new Float32Array(COLS * ROWS).fill(Infinity);
  const cameFrom = new Int32Array(COLS * ROWS).fill(-1);
  const closed = new Uint8Array(COLS * ROWS);
  gScore[startIdx] = 0;

  const heuristic = (idx: number) => {
    const dc = Math.abs((idx % COLS) - goal.col);
    const dr = Math.abs(Math.floor(idx / COLS) - goal.row);
    return Math.max(dc, dr) + (Math.SQRT2 - 1) * Math.min(dc, dr);
  };

  const open: { idx: number; f: number }[] = [
    { idx: startIdx, f: heuristic(startIdx) },
  ];
  const inOpen = new Uint8Array(COLS * ROWS);
  inOpen[startIdx] = 1;

  while (open.length > 0) {
    let bestI = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].f < open[bestI].f) bestI = i;
    }
    const { idx: current } = open.splice(bestI, 1)[0];
    inOpen[current] = 0;

    if (current === goalIdx) break;
    if (closed[current]) continue;
    closed[current] = 1;

    const cc = current % COLS;
    const cr = Math.floor(current / COLS);

    for (const [dc, dr, cost] of DIRS) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
      const nIdx = nr * COLS + nc;
      if (!grid[nIdx] || closed[nIdx]) continue;
      if (dc !== 0 && dr !== 0) {
        if (!grid[cr * COLS + nc] || !grid[nr * COLS + cc]) continue;
      }
      const tentative = gScore[current] + cost;
      if (tentative < gScore[nIdx]) {
        gScore[nIdx] = tentative;
        cameFrom[nIdx] = current;
        if (!inOpen[nIdx]) {
          open.push({ idx: nIdx, f: tentative + heuristic(nIdx) });
          inOpen[nIdx] = 1;
        }
      }
    }
  }

  if (cameFrom[goalIdx] === -1 && goalIdx !== startIdx) {
    return null;
  }

  const cells: number[] = [];
  let cur = goalIdx;
  while (cur !== -1) {
    cells.push(cur);
    if (cur === startIdx) break;
    cur = cameFrom[cur];
  }
  cells.reverse();

  const pts = cells.map((idx) => ({
    x: (idx % COLS) * CELL + CELL / 2,
    y: Math.floor(idx / COLS) * CELL + CELL / 2,
  }));
  // tx/ty were normalized to a standable point above, so the path can end
  // exactly on it.
  pts[pts.length - 1] = { x: tx, y: ty };

  // Greedy line-of-sight smoothing
  const smoothed: { x: number; y: number }[] = [];
  let anchor = { x: sx, y: sy };
  let i = 0;
  while (i < pts.length) {
    let far = i;
    for (let j = pts.length - 1; j > i; j--) {
      if (lineWalkable(anchor.x, anchor.y, pts[j].x, pts[j].y)) {
        far = j;
        break;
      }
    }
    if (far === i) {
      smoothed.push(pts[i]);
      anchor = pts[i];
      i++;
    } else {
      smoothed.push(pts[far]);
      anchor = pts[far];
      i = far + 1;
    }
  }
  return smoothed;
}

export function findPath(
  sx: number,
  sy: number,
  tx: number,
  ty: number,
): { x: number; y: number }[] {
  const direct = runAStar(sx, sy, tx, ty);
  if (direct) return direct;

  // Fallback: route via room doors if crossing rooms/corridor
  const startRoom = roomAt(sx, sy);
  const goalRoom = roomAt(tx, ty);
  const waypoints: { x: number; y: number }[] = [];

  if (startRoom && startRoom !== goalRoom) {
    const startDoor = doorAnchor(startRoom);
    if (startDoor) waypoints.push(startDoor);
  }
  if (goalRoom && goalRoom !== startRoom) {
    const goalDoor = doorAnchor(goalRoom);
    if (goalDoor) waypoints.push(goalDoor);
  }
  waypoints.push({ x: tx, y: ty });

  const combined: { x: number; y: number }[] = [];
  let cx = sx;
  let cy = sy;
  for (const wp of waypoints) {
    const seg = runAStar(cx, cy, wp.x, wp.y);
    if (!seg || seg.length === 0) return [];
    combined.push(...seg);
    cx = seg[seg.length - 1].x;
    cy = seg[seg.length - 1].y;
  }

  // Each segment's runAStar normalizes its own endpoint, so the combined
  // path already ends on a standable point.
  return combined;
}