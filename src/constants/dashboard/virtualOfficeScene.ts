import type {
  OfficeFurniture,
  OfficeRect,
  OfficeRoom,
} from "@/types/dashboard/virtualOffice";

/** World size in abstract units. Rendered through the camera transform. */
export const OFFICE_WORLD = { w: 1600, h: 1040 };

/** The horizontal hallway that connects every room — walking here leaves any meeting. */
export const OFFICE_CORRIDOR: OfficeRect = { x: 24, y: 440, w: 1552, h: 190 };

/** The office entrance — a glowing doorway in the west wall of the corridor. */
export const OFFICE_ENTRANCE: OfficeRect = { x: 10, y: 498, w: 60, h: 74 };

/** Crossing this x inside the entrance band = stepping out of the office. */
export const ENTRANCE_EXIT_X = 28;

export const CORRIDOR_CENTER_Y = OFFICE_CORRIDOR.y + OFFICE_CORRIDOR.h / 2;

export const OFFICE_ROOMS: OfficeRoom[] = [
  {
    id: "lobby",
    name: { en: "Lobby", ar: "اللوبي" },
    rect: { x: 24, y: 24, w: 516, h: 416 },
    door: { x: 238, y: 424, w: 88, h: 56 },
    accent: "#38bdf8",
  },
  {
    id: "studio-a",
    name: { en: "Studio A", ar: "استوديو A" },
    rect: { x: 564, y: 24, w: 516, h: 416 },
    door: { x: 778, y: 424, w: 88, h: 56 },
    accent: "#818cf8",
  },
  {
    id: "studio-b",
    name: { en: "Studio B", ar: "استوديو B" },
    rect: { x: 1104, y: 24, w: 472, h: 416 },
    door: { x: 1296, y: 424, w: 88, h: 56 },
    accent: "#c084fc",
  },
  {
    id: "focus",
    name: { en: "Focus Room", ar: "غرفة التركيز" },
    rect: { x: 24, y: 630, w: 516, h: 386 },
    door: { x: 238, y: 596, w: 88, h: 56 },
    accent: "#34d399",
  },
  {
    id: "lounge",
    name: { en: "Lounge", ar: "الاستراحة" },
    rect: { x: 564, y: 630, w: 516, h: 386 },
    door: { x: 778, y: 596, w: 88, h: 56 },
    accent: "#f59e0b",
  },
  {
    id: "meeting",
    name: { en: "Meeting Room", ar: "غرفة الاجتماعات" },
    rect: { x: 1104, y: 630, w: 472, h: 386 },
    door: { x: 1296, y: 596, w: 88, h: 56 },
    accent: "#fb7185",
  },
];

export const OFFICE_FURNITURE: OfficeFurniture[] = [
  // ── Lobby ──────────────────────────────────────────────
  { id: "lobby-rug", kind: "rug", roomId: "lobby", rect: { x: 130, y: 190, w: 300, h: 170 } },
  { id: "lobby-sofa-1", kind: "sofa", roomId: "lobby", rect: { x: 64, y: 72, w: 180, h: 66 } },
  { id: "lobby-sofa-2", kind: "sofa", roomId: "lobby", rect: { x: 300, y: 72, w: 180, h: 66 } },
  { id: "lobby-table", kind: "table", roomId: "lobby", rect: { x: 210, y: 230, w: 120, h: 74 } },
  { id: "lobby-plant-1", kind: "plant", roomId: "lobby", rect: { x: 468, y: 48, w: 46, h: 46 } },
  { id: "lobby-plant-2", kind: "plant", roomId: "lobby", rect: { x: 48, y: 380, w: 46, h: 46 } },
  { id: "lobby-plant-3", kind: "plant", roomId: "lobby", rect: { x: 468, y: 380, w: 46, h: 46 } },

  // ── Studio A ───────────────────────────────────────────
  { id: "sa-desk-1", kind: "desk", roomId: "studio-a", rect: { x: 604, y: 64, w: 146, h: 62 } },
  { id: "sa-desk-2", kind: "desk", roomId: "studio-a", rect: { x: 782, y: 64, w: 146, h: 62 } },
  { id: "sa-desk-3", kind: "desk", roomId: "studio-a", rect: { x: 604, y: 336, w: 146, h: 62 } },
  { id: "sa-desk-4", kind: "desk", roomId: "studio-a", rect: { x: 782, y: 336, w: 146, h: 62 } },
  { id: "sa-board", kind: "whiteboard", roomId: "studio-a", rect: { x: 960, y: 30, w: 150, h: 14 } },
  { id: "sa-plant-1", kind: "plant", roomId: "studio-a", rect: { x: 1000, y: 380, w: 46, h: 46 } },
  { id: "sa-plant-2", kind: "plant", roomId: "studio-a", rect: { x: 580, y: 190, w: 42, h: 42 } },

  // ── Studio B ───────────────────────────────────────────
  { id: "sb-desk-1", kind: "desk", roomId: "studio-b", rect: { x: 1144, y: 64, w: 146, h: 62 } },
  { id: "sb-desk-2", kind: "desk", roomId: "studio-b", rect: { x: 1322, y: 64, w: 146, h: 62 } },
  { id: "sb-desk-3", kind: "desk", roomId: "studio-b", rect: { x: 1144, y: 336, w: 146, h: 62 } },
  { id: "sb-board", kind: "whiteboard", roomId: "studio-b", rect: { x: 1420, y: 30, w: 140, h: 14 } },
  { id: "sb-plant-1", kind: "plant", roomId: "studio-b", rect: { x: 1510, y: 380, w: 46, h: 46 } },
  { id: "sb-plant-2", kind: "plant", roomId: "studio-b", rect: { x: 1510, y: 48, w: 46, h: 46 } },
  { id: "sb-plant-3", kind: "plant", roomId: "studio-b", rect: { x: 1120, y: 190, w: 42, h: 42 } },

  // ── Focus room ─────────────────────────────────────────
  { id: "focus-desk-1", kind: "desk", roomId: "focus", rect: { x: 64, y: 916, w: 146, h: 62 } },
  { id: "focus-desk-2", kind: "desk", roomId: "focus", rect: { x: 246, y: 916, w: 146, h: 62 } },
  { id: "focus-board", kind: "whiteboard", roomId: "focus", rect: { x: 110, y: 634, w: 150, h: 14 } },
  { id: "focus-plant-1", kind: "plant", roomId: "focus", rect: { x: 468, y: 940, w: 46, h: 46 } },
  { id: "focus-plant-2", kind: "plant", roomId: "focus", rect: { x: 48, y: 664, w: 46, h: 46 } },
  { id: "focus-plant-3", kind: "plant", roomId: "focus", rect: { x: 468, y: 664, w: 46, h: 46 } },

  // ── Lounge ─────────────────────────────────────────────
  { id: "lounge-rug", kind: "rug", roomId: "lounge", rect: { x: 660, y: 700, w: 320, h: 170 } },
  { id: "lounge-sofa-1", kind: "sofa", roomId: "lounge", rect: { x: 604, y: 916, w: 180, h: 66 } },
  { id: "lounge-sofa-2", kind: "sofa", roomId: "lounge", rect: { x: 820, y: 916, w: 180, h: 66 } },
  { id: "lounge-table", kind: "table", roomId: "lounge", rect: { x: 744, y: 756, w: 120, h: 74 } },
  { id: "lounge-plant-1", kind: "plant", roomId: "lounge", rect: { x: 1008, y: 940, w: 46, h: 46 } },
  { id: "lounge-plant-2", kind: "plant", roomId: "lounge", rect: { x: 580, y: 700, w: 46, h: 46 } },
  { id: "lounge-plant-3", kind: "plant", roomId: "lounge", rect: { x: 1008, y: 700, w: 46, h: 46 } },
  { id: "lounge-shelf", kind: "shelf", roomId: "lounge", rect: { x: 586, y: 636, w: 130, h: 30 } },

  // ── Meeting room ───────────────────────────────────────
  { id: "meet-rug", kind: "rug", roomId: "meeting", rect: { x: 1200, y: 700, w: 280, h: 190 } },
  { id: "meet-table", kind: "table", roomId: "meeting", rect: { x: 1250, y: 746, w: 180, h: 104 } },
  { id: "meet-board-2", kind: "whiteboard", roomId: "meeting", rect: { x: 1260, y: 634, w: 160, h: 14 } },
  { id: "meet-plant-1", kind: "plant", roomId: "meeting", rect: { x: 1510, y: 940, w: 46, h: 46 } },
  { id: "meet-plant-2", kind: "plant", roomId: "meeting", rect: { x: 1120, y: 940, w: 46, h: 46 } },
  { id: "meet-plant-3", kind: "plant", roomId: "meeting", rect: { x: 1510, y: 664, w: 46, h: 46 } },

  // ── Corridor greenery (clear of the entrance & the monument) ──
  { id: "cor-plant-1", kind: "plant", roomId: "", rect: { x: 150, y: 452, w: 40, h: 40 } },
  { id: "cor-plant-2", kind: "plant", roomId: "", rect: { x: 150, y: 578, w: 40, h: 40 } },
  { id: "cor-plant-3", kind: "plant", roomId: "", rect: { x: 1496, y: 452, w: 40, h: 40 } },
  { id: "cor-plant-4", kind: "plant", roomId: "", rect: { x: 1496, y: 578, w: 40, h: 40 } },
  { id: "cor-plant-5", kind: "plant", roomId: "", rect: { x: 620, y: 452, w: 40, h: 40 } },
  { id: "cor-plant-6", kind: "plant", roomId: "", rect: { x: 940, y: 578, w: 40, h: 40 } },
  { id: "cor-monument", kind: "monument", roomId: "", rect: { x: 762, y: 497, w: 76, h: 76 } },
];

/** Where the player spawns — standing at the office entrance door. */
export const INITIAL_USER_POS = { x: 66, y: CORRIDOR_CENTER_Y };

