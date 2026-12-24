/**
 * Isometric projection shared by the office viewport (input/camera)
 * and the scene renderer (drawing).
 */

export const ISO_C = 0.86; // horizontal squash factor
export const ISO_S = 0.48; // vertical squash factor

export interface IsoCamera {
  zoom: number;
  panX: number;
  panY: number;
}

/** World (x, y, height z) → screen coordinates. */
export function toIso(
  x: number,
  y: number,
  z: number,
  cam: IsoCamera,
): { sx: number; sy: number } {
  return {
    sx: (x - y) * ISO_C * cam.zoom + cam.panX,
    sy: (x + y) * ISO_S * cam.zoom - z * cam.zoom + cam.panY,
  };
}

/** Screen → world floor point (z = 0). */
export function fromIso(
  sx: number,
  sy: number,
  cam: IsoCamera,
): { x: number; y: number } {
  const dx = (sx - cam.panX) / (ISO_C * cam.zoom);
  const dy = (sy - cam.panY) / (ISO_S * cam.zoom);
  return { x: (dx + dy) / 2, y: (dy - dx) / 2 };
}

/**
 * Screen-space bounding box of the whole iso scene
 * (floor diamond + wall heights above + slab thickness below).
 */
export const ISO_VIEW = {
  minX: (24 - 1016) * ISO_C, // ≈ -853
  maxX: (1576 - 24) * ISO_C, // ≈ 1335
  minY: -150, // monument / label heights above the floor
  maxY: (1576 + 1016) * ISO_S + 34, // floor bottom + slab side
};

export const ISO_VIEW_W = ISO_VIEW.maxX - ISO_VIEW.minX;
export const ISO_VIEW_H = ISO_VIEW.maxY - ISO_VIEW.minY;
