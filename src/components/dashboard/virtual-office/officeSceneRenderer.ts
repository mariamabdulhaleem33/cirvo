import {
  OFFICE_CORRIDOR,
  OFFICE_ENTRANCE,
  OFFICE_FURNITURE,
  OFFICE_ROOMS,
  OFFICE_WORLD,
} from "@/constants/dashboard/virtualOfficeScene";
import { toIso, type IsoCamera } from "@/lib/officeIso";
import type {
  LocalizedOfficeRoom,
  OfficeFurniture,
  OfficeRoom,
} from "@/types/dashboard/virtualOffice";

export interface SceneCharacter {
  id: string;
  x: number;
  y: number;
  roomId: string | null;
  color: string;
  name: string;
  isYou: boolean;
  isSpeaking: boolean;
  micOn: boolean;
  camOn: boolean;
  handRaised: boolean;
  moving: boolean;
}

interface Pt {
  sx: number;
  sy: number;
}

/* ---------- small helpers ---------- */

function poly(ctx: CanvasRenderingContext2D, pts: Pt[], fill: string) {
  ctx.beginPath();
  ctx.moveTo(pts[0].sx, pts[0].sy);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].sx, pts[i].sy);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function hexMix(hex: string, other: string, amount: number): string {
  const a = parseInt(hex.slice(1), 16);
  const b = parseInt(other.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) * (1 - amount) + ((b >> 16) & 255) * amount);
  const g = Math.round(((a >> 8) & 255) * (1 - amount) + ((b >> 8) & 255) * amount);
  const bl = Math.round((a & 255) * (1 - amount) + (b & 255) * amount);
  return `#${((r << 16) | (g << 8) | bl).toString(16).padStart(6, "0")}`;
}

/** Extruded box with iso-projected faces (top + the two viewer-facing sides). */
function isoBox(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  z0: number,
  colors: { top: string; left: string; right: string },
  edgeStroke?: string,
) {
  const zt = z0 + h;
  const A = toIso(x, y, zt, cam);
  const B = toIso(x + w, y, zt, cam);
  const C = toIso(x + w, y + d, zt, cam);
  const D = toIso(x, y + d, zt, cam);
  const B0 = toIso(x + w, y, z0, cam);
  const C0 = toIso(x + w, y + d, z0, cam);
  const D0 = toIso(x, y + d, z0, cam);
  poly(ctx, [B0, C0, C, B], colors.right); // +x face
  poly(ctx, [D0, C0, C, D], colors.left); // +y face
  poly(ctx, [A, B, C, D], colors.top);
  if (edgeStroke) {
    ctx.beginPath();
    ctx.moveTo(A.sx, A.sy);
    ctx.lineTo(B.sx, B.sy);
    ctx.lineTo(C.sx, C.sy);
    ctx.lineTo(D.sx, D.sy);
    ctx.closePath();
    ctx.strokeStyle = edgeStroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

/** Vertical cylinder (tables, the monument pedestal, plant pots). */
function isoCylinder(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  cx: number,
  cy: number,
  r: number,
  h: number,
  z0: number,
  colors: { top: string; side: string },
) {
  const rx = r * 1.22 * cam.zoom;
  const ry = r * 0.68 * cam.zoom;
  const topC = toIso(cx, cy, z0 + h, cam);
  const botC = toIso(cx, cy, z0, cam);
  // side band
  ctx.beginPath();
  ctx.moveTo(topC.sx - rx, topC.sy);
  ctx.lineTo(topC.sx - rx, botC.sy);
  ctx.ellipse(botC.sx, botC.sy, rx, ry, 0, Math.PI, 0, true);
  ctx.lineTo(topC.sx + rx, topC.sy);
  ctx.ellipse(topC.sx, topC.sy, rx, ry, 0, 0, Math.PI, true);
  ctx.closePath();
  ctx.fillStyle = colors.side;
  ctx.fill();
  // top
  ctx.beginPath();
  ctx.ellipse(topC.sx, topC.sy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = colors.top;
  ctx.fill();
}

/** Flat iso ellipse lying on the floor. */
function floorEllipse(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  cx: number,
  cy: number,
  r: number,
  fill: string,
) {
  const c = toIso(cx, cy, 0, cam);
  ctx.beginPath();
  ctx.ellipse(c.sx, c.sy, r * 1.22 * cam.zoom, r * 0.68 * cam.zoom, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

/* ---------- furniture ---------- */

function drawFurniture(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  f: OfficeFurniture,
) {
  const { x, y, w, h } = f.rect;
  const z = cam.zoom;

  switch (f.kind) {
    case "desk": {
      // legs shadow + body (light wood top, white sides — like the reference)
      isoBox(ctx, cam, x + 6, y + 6, w, h, 3, 0, { top: "rgba(0,0,0,0.18)", left: "rgba(0,0,0,0.18)", right: "rgba(0,0,0,0.18)" });
      isoBox(ctx, cam, x, y, w, h, 26, 0, { top: "#caa27b", left: "#efe9f6", right: "#d9d2ec" });
      // monitor (dark screen with a blue glow face toward the room)
      isoBox(ctx, cam, x + w * 0.32, y + h * 0.3, w * 0.36, 8, 26, 26, {
        top: "#1e293b",
        left: "#0f172a",
        right: "#38bdf8",
      });
      // chair on the near side
      isoBox(ctx, cam, x + w / 2 - 16, y + h + 12, 32, 30, 16, 0, {
        top: "#8b93b8",
        left: "#6d7499",
        right: "#5a6085",
      });
      break;
    }
    case "sofa": {
      isoBox(ctx, cam, x + 5, y + 5, w, h, 3, 0, { top: "rgba(0,0,0,0.16)", left: "rgba(0,0,0,0.16)", right: "rgba(0,0,0,0.16)" });
      isoBox(ctx, cam, x, y, w, h, 22, 0, { top: "#8b7cf6", left: "#7a6ae0", right: "#6a5cd0" });
      // backrest
      isoBox(ctx, cam, x, y, w, 16, 40, 0, { top: "#9c8ffb", left: "#8b7cf6", right: "#7a6ae0" });
      // armrests
      isoBox(ctx, cam, x, y, 16, h, 34, 0, { top: "#9c8ffb", left: "#8b7cf6", right: "#7a6ae0" });
      isoBox(ctx, cam, x + w - 16, y, 16, h, 34, 0, { top: "#9c8ffb", left: "#8b7cf6", right: "#7a6ae0" });
      break;
    }
    case "table": {
      isoCylinder(ctx, cam, x + w / 2, y + h / 2, Math.min(w, h) * 0.62, 22, 0, {
        top: "#caa27b",
        side: "#a67f5c",
      });
      isoCylinder(ctx, cam, x + w / 2, y + h / 2, Math.min(w, h) * 0.2, 3, 22, {
        top: "#efe9f6",
        side: "#d9d2ec",
      });
      break;
    }
    case "rug": {
      floorEllipse(ctx, cam, x + w / 2, y + h / 2, Math.min(w, h) * 0.62, "rgba(139, 124, 246, 0.30)");
      floorEllipse(ctx, cam, x + w / 2, y + h / 2, Math.min(w, h) * 0.4, "rgba(196, 181, 253, 0.25)");
      break;
    }
    case "plant": {
      const cx = x + w / 2;
      const cy = y + h / 2;
      // pot
      isoCylinder(ctx, cam, cx, cy, w * 0.22, 14, 0, { top: "#8a6a4f", side: "#6b4f35" });
      // foliage — two-tone spheres
      const top = toIso(cx, cy, 34, cam);
      const r = w * 0.34 * z;
      const grad = ctx.createRadialGradient(
        top.sx - r * 0.35, top.sy - r * 0.4, r * 0.15,
        top.sx, top.sy, r,
      );
      grad.addColorStop(0, "#5eead4");
      grad.addColorStop(0.55, "#10b981");
      grad.addColorStop(1, "#047857");
      ctx.beginPath();
      ctx.arc(top.sx, top.sy, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      const side = toIso(cx + w * 0.18, cy + w * 0.1, 22, cam);
      ctx.beginPath();
      ctx.arc(side.sx, side.sy, r * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = "#0d9488";
      ctx.fill();
      break;
    }
    case "whiteboard": {
      isoBox(ctx, cam, x, y, w, 8, 46, 26, { top: "#f8fafc", left: "#e2e8f0", right: "#cbd5e1" });
      break;
    }
    case "shelf": {
      isoBox(ctx, cam, x, y, w, h, 64, 0, { top: "#caa27b", left: "#b08a64", right: "#966f4e" });
      // shelf lines + books
      for (let i = 1; i <= 2; i++) {
        const p1 = toIso(x + 6, y + h, i * 20, cam);
        const p2 = toIso(x + w - 6, y + h, i * 20, cam);
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.strokeStyle = "#8a6a4f";
        ctx.lineWidth = Math.max(1, 2 * z);
        ctx.stroke();
      }
      const bookColors = ["#f43f5e", "#38bdf8", "#f59e0b", "#34d399", "#a78bfa"];
      for (let i = 0; i < 5; i++) {
        const bx = x + 14 + i * (w - 28) / 5;
        isoBox(ctx, cam, bx, y + 6, 9, h - 14, 13 + (i % 3) * 3, 42, {
          top: bookColors[i],
          left: bookColors[i],
          right: hexMix(bookColors[i], "#000000", 0.2),
        });
      }
      break;
    }
    case "monument": {
      // glowing "C" on a pedestal — the centerpiece from the reference
      const cx = x + w / 2;
      const cy = y + h / 2;
      isoCylinder(ctx, cam, cx, cy, 52, 10, 0, { top: "#e7e4f8", side: "#b9b4de" });
      isoCylinder(ctx, cam, cx, cy, 36, 10, 10, { top: "#f2f0fc", side: "#cfcaea" });
      // C letter
      const cTop = toIso(cx, cy, 20, cam);
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `900 ${Math.max(28, 92 * z)}px "Readex Pro", sans-serif`;
      const cGrad = ctx.createLinearGradient(cTop.sx, cTop.sy - 60 * z, cTop.sx, cTop.sy + 40 * z);
      cGrad.addColorStop(0, "#22d3ee");
      cGrad.addColorStop(1, "#7c3aed");
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 26 * z;
      ctx.fillStyle = cGrad;
      ctx.fillText("C", cTop.sx, cTop.sy - 34 * z);
      ctx.restore();
      break;
    }
  }
}

/* ---------- characters (capsule pawns) ---------- */

function drawCharacter(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  ch: SceneCharacter,
  now: number,
) {
  const z = cam.zoom;
  const walking = ch.moving;
  const bob = walking ? Math.abs(Math.sin(now / 115)) * 3 * z : 0;
  const swing = walking ? Math.sin(now / 115) * 0.55 : 0;
  const feet = toIso(ch.x, ch.y, 0, cam);
  const bodyW = 21 * z;
  const bodyH = 23 * z;
  const headR = 10.5 * z;
  const baseY = feet.sy - bob * 0.35;
  const torsoTop = baseY - 8 * z - bodyH;
  const headCY = torsoTop - headR * 0.85;

  // shadow
  ctx.beginPath();
  ctx.ellipse(feet.sx, feet.sy + 2 * z, 14 * z, 6.5 * z, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(15, 10, 40, 0.3)";
  ctx.fill();

  // speaking glow ring
  if (ch.isSpeaking) {
    const pulse = 1 + Math.sin(now / 190) * 0.12;
    ctx.save();
    ctx.shadowColor = "#34d399";
    ctx.shadowBlur = 16 * z;
    ctx.beginPath();
    ctx.ellipse(feet.sx, feet.sy, 20 * z * pulse, 10 * z * pulse, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(52, 211, 153, 0.9)";
    ctx.lineWidth = Math.max(1.5, 3 * z);
    ctx.stroke();
    ctx.restore();
  }

  // "you" dashed ring
  if (ch.isYou) {
    ctx.beginPath();
    ctx.ellipse(feet.sx, feet.sy, 23 * z, 11.5 * z, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.9)";
    ctx.lineWidth = Math.max(1.5, 2.5 * z);
    ctx.setLineDash([8 * z, 6 * z]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const skin = "#fde8c8";
  const hair = hexMix(ch.color, "#1f2937", 0.62);

  // legs (little scissor while walking)
  ctx.fillStyle = "#334155";
  const legSwing = walking ? Math.sin(now / 115) * 3.5 * z : 0;
  ctx.beginPath();
  ctx.roundRect(feet.sx - 6.5 * z, baseY - 9 * z + Math.max(0, legSwing), 5.5 * z, 10 * z - Math.max(0, legSwing), 2.5 * z);
  ctx.roundRect(feet.sx + 1 * z, baseY - 9 * z + Math.max(0, -legSwing), 5.5 * z, 10 * z - Math.max(0, -legSwing), 2.5 * z);
  ctx.fill();

  // arms — swing while walking; the right arm goes up when the hand is raised
  const armW = 6 * z;
  const armH = 16 * z;
  const drawArm = (side: -1 | 1, raised: boolean) => {
    const shoulderX = feet.sx + side * (bodyW / 2 + armW * 0.28);
    const shoulderY = torsoTop + 4 * z;
    ctx.save();
    ctx.translate(shoulderX, shoulderY);
    if (raised) {
      ctx.rotate(side * -2.35 + Math.sin(now / 200) * 0.12);
    } else {
      ctx.rotate(side * 0.16 + side * swing * -1);
    }
    ctx.beginPath();
    ctx.roundRect(-armW / 2, -1 * z, armW, armH, armW / 2);
    ctx.fillStyle = hexMix(ch.color, "#000000", 0.08);
    ctx.fill();
    // hand
    ctx.beginPath();
    ctx.arc(0, armH + 1 * z, 3.4 * z, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.restore();
  };
  drawArm(-1, false);
  drawArm(1, ch.handRaised);

  // torso (rounded capsule with soft gradient)
  const grad = ctx.createLinearGradient(feet.sx - bodyW / 2, torsoTop, feet.sx + bodyW / 2, baseY);
  grad.addColorStop(0, hexMix(ch.color, "#ffffff", 0.35));
  grad.addColorStop(1, ch.color);
  ctx.beginPath();
  ctx.roundRect(feet.sx - bodyW / 2, torsoTop, bodyW, bodyH + 8 * z, 8 * z);
  ctx.fillStyle = grad;
  ctx.fill();

  // head: skin circle + hair cap
  ctx.beginPath();
  ctx.arc(feet.sx, headCY, headR, 0, Math.PI * 2);
  ctx.fillStyle = skin;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(feet.sx, headCY - headR * 0.12, headR, Math.PI * 1.02, Math.PI * 1.98);
  ctx.fillStyle = hair;
  ctx.fill();
  // hair sides
  ctx.beginPath();
  ctx.roundRect(feet.sx - headR, headCY - headR * 0.35, headR * 0.32, headR * 0.75, 2 * z);
  ctx.roundRect(feet.sx + headR * 0.68, headCY - headR * 0.35, headR * 0.32, headR * 0.75, 2 * z);
  ctx.fill();
  // eyes
  ctx.beginPath();
  ctx.arc(feet.sx - 3.4 * z, headCY + 0.5 * z, 1.35 * z, 0, Math.PI * 2);
  ctx.arc(feet.sx + 3.4 * z, headCY + 0.5 * z, 1.35 * z, 0, Math.PI * 2);
  ctx.fillStyle = "#1e293b";
  ctx.fill();

  // media dots on the torso (green = mic live, blue = camera live)
  let dotX = feet.sx + bodyW * 0.08;
  const dotY = torsoTop + bodyH * 0.62;
  if (ch.micOn) {
    ctx.beginPath();
    ctx.arc(dotX, dotY, 3 * z + 1, 0, Math.PI * 2);
    ctx.fillStyle = "#34d399";
    ctx.fill();
    dotX += 7.5 * z;
  }
  if (ch.camOn) {
    ctx.beginPath();
    ctx.arc(dotX, dotY, 3 * z + 1, 0, Math.PI * 2);
    ctx.fillStyle = "#38bdf8";
    ctx.fill();
  }

  // full name pill below the feet
  if (z > 0.32) {
    ctx.font = `600 ${Math.max(9, 10.5 * z)}px "Readex Pro", sans-serif`;
    const tw = ctx.measureText(ch.name).width;
    const padX = 7 * z;
    const pillW = tw + padX * 2;
    const pillH = Math.max(13, 16 * z);
    const py = feet.sy + 7 * z;
    ctx.beginPath();
    ctx.roundRect(feet.sx - pillW / 2, py, pillW, pillH, pillH / 2);
    ctx.fillStyle = ch.isYou ? "rgba(8, 47, 73, 0.85)" : "rgba(11, 19, 43, 0.75)";
    ctx.fill();
    if (ch.isYou) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.8)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(ch.name, feet.sx, py + pillH / 2 + 0.5);
  }
}

/* ---------- walls ---------- */

const WALL_T = 10;
const WALL_H = 34;

function wallSegment(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  accent: string,
  isHere: boolean,
) {
  const horizontal = y1 === y2;
  const bx = horizontal ? Math.min(x1, x2) : x1 - WALL_T / 2;
  const by = horizontal ? y1 - WALL_T / 2 : Math.min(y1, y2);
  const bw = horizontal ? Math.abs(x2 - x1) : WALL_T;
  const bd = horizontal ? WALL_T : Math.abs(y2 - y1);
  isoBox(
    ctx, cam, bx, by, bw, bd, WALL_H, 0,
    {
      top: isHere ? hexMix(accent, "#ffffff", 0.55) : "#f2f1fa",
      left: isHere ? hexMix(accent, "#ffffff", 0.2) : "#dcd9f0",
      right: isHere ? hexMix(accent, "#000000", 0.05) : "#c9c5e6",
    },
    "rgba(30, 27, 75, 0.35)",
  );
}

function doorPosts(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  room: OfficeRoom,
  now: number,
) {
  const horizontal = room.door.y + room.door.h > room.rect.y + room.rect.h; // door on bottom wall?
  const wallY = horizontal ? room.rect.y + room.rect.h : room.rect.y;
  const glow = 0.75 + Math.sin(now / 420) * 0.25;
  for (const px of [room.door.x, room.door.x + room.door.w]) {
    ctx.save();
    ctx.shadowColor = room.accent;
    ctx.shadowBlur = 14 * cam.zoom * glow;
    isoBox(ctx, cam, px - 4, wallY - 4, 8, 8, 46, 0, {
      top: hexMix(room.accent, "#ffffff", 0.4),
      left: room.accent,
      right: hexMix(room.accent, "#000000", 0.15),
    });
    ctx.restore();
  }
}

/* ---------- main entry ---------- */

export function drawOfficeScene(
  ctx: CanvasRenderingContext2D,
  vw: number,
  vh: number,
  cam: IsoCamera,
  rooms: LocalizedOfficeRoom[],
  characters: SceneCharacter[],
  joinedRoomId: string | null,
  now: number,
) {
  const z = cam.zoom;

  // ── deep navy backdrop with a soft radial light, like the reference ──
  const bg = ctx.createRadialGradient(vw * 0.42, vh * 0.4, 40, vw * 0.5, vh * 0.55, Math.max(vw, vh) * 0.85);
  bg.addColorStop(0, "#2a3280");
  bg.addColorStop(0.55, "#151b4e");
  bg.addColorStop(1, "#0a0e2e");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, vw, vh);

  // ── platform slab ──
  const M = 24;
  isoBox(
    ctx, cam,
    M, M, OFFICE_WORLD.w - M * 2, OFFICE_WORLD.h - M * 2, 26, -26,
    { top: "#d9d6ee", left: "#b3aede", right: "#9d97cf" },
  );

  // corridor floor tint + dashed guide
  poly(
    ctx,
    [
      toIso(OFFICE_CORRIDOR.x, OFFICE_CORRIDOR.y, 0.5, cam),
      toIso(OFFICE_CORRIDOR.x + OFFICE_CORRIDOR.w, OFFICE_CORRIDOR.y, 0.5, cam),
      toIso(OFFICE_CORRIDOR.x + OFFICE_CORRIDOR.w, OFFICE_CORRIDOR.y + OFFICE_CORRIDOR.h, 0.5, cam),
      toIso(OFFICE_CORRIDOR.x, OFFICE_CORRIDOR.y + OFFICE_CORRIDOR.h, 0.5, cam),
    ],
    "rgba(148, 163, 184, 0.16)",
  );

  // ── corridor end walls (east solid, west holds the entrance doorway) ──
  const CY0 = OFFICE_CORRIDOR.y;
  const CY1 = OFFICE_CORRIDOR.y + OFFICE_CORRIDOR.h;
  // east end
  wallSegment(ctx, cam, OFFICE_CORRIDOR.x + OFFICE_CORRIDOR.w, CY0, OFFICE_CORRIDOR.x + OFFICE_CORRIDOR.w, CY1, "#94a3b8", false);
  // west end with the entrance gap
  wallSegment(ctx, cam, OFFICE_CORRIDOR.x, CY0, OFFICE_CORRIDOR.x, OFFICE_ENTRANCE.y, "#94a3b8", false);
  wallSegment(ctx, cam, OFFICE_CORRIDOR.x, OFFICE_ENTRANCE.y + OFFICE_ENTRANCE.h, OFFICE_CORRIDOR.x, CY1, "#94a3b8", false);

  // ── inter-room wall strips (rooms read as fully enclosed) ──
  for (const gx of [540, 1080]) {
    isoBox(ctx, cam, gx, 24, 24, 416, WALL_H, 0, { top: "#f2f1fa", left: "#dcd9f0", right: "#c9c5e6" }, "rgba(30, 27, 75, 0.35)");
    isoBox(ctx, cam, gx, 630, 24, 386, WALL_H, 0, { top: "#f2f1fa", left: "#dcd9f0", right: "#c9c5e6" }, "rgba(30, 27, 75, 0.35)");
  }

  // ── entrance doorway: glowing posts + lintel + light spill ──
  {
    const glow = 0.8 + Math.sin(now / 380) * 0.2;
    ctx.save();
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 18 * cam.zoom * glow;
    isoBox(ctx, cam, OFFICE_CORRIDOR.x - 5, OFFICE_ENTRANCE.y - 4, 10, 10, 58, 0, {
      top: "#bae6fd", left: "#38bdf8", right: "#0284c7",
    });
    isoBox(ctx, cam, OFFICE_CORRIDOR.x - 5, OFFICE_ENTRANCE.y + OFFICE_ENTRANCE.h - 6, 10, 10, 58, 0, {
      top: "#bae6fd", left: "#38bdf8", right: "#0284c7",
    });
    // lintel
    isoBox(ctx, cam, OFFICE_CORRIDOR.x - 5, OFFICE_ENTRANCE.y - 4, 10, OFFICE_ENTRANCE.h + 8, 9, 52, {
      top: "#e0f2fe", left: "#7dd3fc", right: "#38bdf8",
    });
    ctx.restore();
    // light spilling onto the floor inside the doorway
    const spill = toIso(OFFICE_ENTRANCE.x + 34, OFFICE_ENTRANCE.y + OFFICE_ENTRANCE.h / 2, 1, cam);
    const spillGrad = ctx.createRadialGradient(spill.sx, spill.sy, 2, spill.sx, spill.sy, 60 * cam.zoom);
    spillGrad.addColorStop(0, "rgba(125, 211, 252, 0.5)");
    spillGrad.addColorStop(1, "rgba(125, 211, 252, 0)");
    ctx.beginPath();
    ctx.ellipse(spill.sx, spill.sy, 78 * cam.zoom, 40 * cam.zoom, 0, 0, Math.PI * 2);
    ctx.fillStyle = spillGrad;
    ctx.fill();
  }

  const charIn = (roomId: string | null) =>
    characters.filter((c) => c.roomId === roomId);

  const roomById = (id: string) => OFFICE_ROOMS.find((r) => r.id === id)!;

  const drawRoomInterior = (room: LocalizedOfficeRoom) => {
    const isHere = joinedRoomId === room.id;
    const { x, y, w, h } = room.rect;

    // tinted floor
    poly(
      ctx,
      [toIso(x, y, 1, cam), toIso(x + w, y, 1, cam), toIso(x + w, y + h, 1, cam), toIso(x, y + h, 1, cam)],
      isHere ? hexMix(room.accent, "#e9e7f8", 0.72) : "#e6e4f4",
    );

    // door mat on the floor
    const d = room.door;
    poly(
      ctx,
      [toIso(d.x, d.y, 1.5, cam), toIso(d.x + d.w, d.y, 1.5, cam), toIso(d.x + d.w, d.y + d.h, 1.5, cam), toIso(d.x, d.y + d.h, 1.5, cam)],
      hexMix(room.accent, "#ffffff", 0.55),
    );

    // depth-sorted furniture + occupants
    type Item =
      | { kind: "furn"; furn: OfficeFurniture; depth: number }
      | { kind: "char"; ch: SceneCharacter; depth: number };
    const items: Item[] = [];
    for (const f of OFFICE_FURNITURE) {
      if (f.roomId !== room.id) continue;
      items.push({ kind: "furn", furn: f, depth: f.rect.x + f.rect.y + (f.rect.w + f.rect.h) / 2 });
    }
    for (const c of charIn(room.id)) {
      items.push({ kind: "char", ch: c, depth: c.x + c.y });
    }
    items.sort((a, b) => a.depth - b.depth);

    // far walls first (top + left edges) — bottom-row rooms have their door in the top wall
    const doorOnTop = room.door.y + room.door.h / 2 <= room.rect.y + room.rect.h / 2;
    if (doorOnTop) {
      wallSegment(ctx, cam, x, y, room.door.x, y, room.accent, isHere);
      wallSegment(ctx, cam, room.door.x + room.door.w, y, x + w, y, room.accent, isHere);
    } else {
      wallSegment(ctx, cam, x, y, x + w, y, room.accent, isHere);
    }
    wallSegment(ctx, cam, x, y, x, y + h, room.accent, isHere);

    for (const it of items) {
      if (it.kind === "furn") drawFurniture(ctx, cam, it.furn);
      else drawCharacter(ctx, cam, it.ch, now);
    }

    // near walls (bottom + right edges) with the door gap
    const doorOnBottom = room.door.y + room.door.h / 2 > room.rect.y + room.rect.h / 2;
    if (doorOnBottom) {
      wallSegment(ctx, cam, x, y + h, room.door.x, y + h, room.accent, isHere);
      wallSegment(ctx, cam, room.door.x + room.door.w, y + h, x + w, y + h, room.accent, isHere);
    } else {
      wallSegment(ctx, cam, x, y + h, x + w, y + h, room.accent, isHere);
    }
    wallSegment(ctx, cam, x + w, y, x + w, y + h, room.accent, isHere);

    doorPosts(ctx, cam, roomById(room.id), now);

    // corner posts — crisp room corners
    for (const [cx, cy] of [
      [x, y],
      [x + w, y],
      [x, y + h],
      [x + w, y + h],
    ] as const) {
      isoBox(ctx, cam, cx - 5, cy - 5, 10, 10, WALL_H + 8, 0, {
        top: isHere ? hexMix(room.accent, "#ffffff", 0.4) : "#faf9ff",
        left: isHere ? hexMix(room.accent, "#ffffff", 0.1) : "#e6e3f6",
        right: isHere ? room.accent : "#d0ccec",
      });
    }

    // floating room label
    const center = toIso(x + w / 2, y + h / 2, 118, cam);
    const count = charIn(room.id).length;
    const label = `${room.label} · ${count}`;
    ctx.font = `700 ${Math.max(10, 13 * z)}px "Readex Pro", sans-serif`;
    const tw = ctx.measureText(label).width;
    const pw = tw + 26 * z;
    const ph = Math.max(18, 24 * z);
    ctx.beginPath();
    ctx.roundRect(center.sx - pw / 2, center.sy - ph / 2, pw, ph, ph / 2);
    ctx.fillStyle = isHere ? hexMix(room.accent, "#0b132b", 0.35) : "rgba(11, 19, 43, 0.66)";
    ctx.fill();
    ctx.strokeStyle = room.accent;
    ctx.globalAlpha = isHere ? 0.95 : 0.4;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, center.sx, center.sy + 0.5);
  };

  // ── draw order: top rooms → corridor layer → bottom rooms ──
  for (const room of rooms.filter((r) => r.rect.y < OFFICE_CORRIDOR.y)) {
    drawRoomInterior(room);
  }

  // corridor layer: monument, corridor plants, and people walking between rooms
  {
    type Item =
      | { kind: "furn"; furn: OfficeFurniture; depth: number }
      | { kind: "char"; ch: SceneCharacter; depth: number };
    const items: Item[] = [];
    for (const f of OFFICE_FURNITURE) {
      if (f.roomId !== "") continue;
      items.push({ kind: "furn", furn: f, depth: f.rect.x + f.rect.y + (f.rect.w + f.rect.h) / 2 });
    }
    for (const c of charIn(null)) {
      items.push({ kind: "char", ch: c, depth: c.x + c.y });
    }
    items.sort((a, b) => a.depth - b.depth);
    for (const it of items) {
      if (it.kind === "furn") drawFurniture(ctx, cam, it.furn);
      else drawCharacter(ctx, cam, it.ch, now);
    }
  }

  for (const room of rooms.filter((r) => r.rect.y >= OFFICE_CORRIDOR.y)) {
    drawRoomInterior(room);
  }
}
