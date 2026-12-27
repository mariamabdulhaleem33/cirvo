export interface Palette {

  backdrop: string;
  floor: string;
  floorLine: string;
  room: string;
  roomLine: string;

  roomEdge: string;
  wallTop: string;
  wallFront: string;
}

const PALETTES = {
  midnight: {
    backdrop: "#12153a",
    floor: "#c4c9ea",
    floorLine: "#b7bde2",
    room: "#e7e9fb",
    roomLine: "#d9dcf4",
    roomEdge: "#6f63e8",
    wallTop: "#f7f7ff",
    wallFront: "#9aa1d4",
  },
  daylight: {
    backdrop: "#cfdaf0",
    floor: "#edf1fa",
    floorLine: "#dfe6f4",
    room: "#ffffff",
    roomLine: "#eaeffa",
    roomEdge: "#2f7be0",
    wallTop: "#ffffff",
    wallFront: "#b2bfdc",
  },
  timber: {
    backdrop: "#33241b",
    floor: "#dcbd95",
    floorLine: "#cfae84",
    room: "#f3e2ca",
    roomLine: "#e8d3b5",
    roomEdge: "#a85d1f",
    wallTop: "#fdf6ea",
    wallFront: "#b18c67",
  },
  garden: {
    backdrop: "#17352a",
    floor: "#c3dfc4",
    floorLine: "#b4d4b6",
    room: "#eaf5e8",
    roomLine: "#dbebd9",
    roomEdge: "#1d7d53",
    wallTop: "#f8fcf6",
    wallFront: "#88b192",
  },
  slate: {
    backdrop: "#1b2029",
    floor: "#bcc4cf",
    floorLine: "#afb8c5",
    room: "#e4e8ed",
    roomLine: "#d6dce3",
    roomEdge: "#0e7490",
    wallTop: "#f7f9fb",
    wallFront: "#8793a3",
  },
} satisfies Record<string, Palette>;

export type ThemeName = keyof typeof PALETTES;
export const THEMES = Object.keys(PALETTES) as ThemeName[];

export function paletteOf(theme: string): Palette {
  return theme in PALETTES ? PALETTES[theme as ThemeName] : PALETTES.midnight;
}

export const STATUS_COLORS = {
  available: "#16a34a",
  busy: "#dc2626",
  away: "#f59e0b",
  break: "#6b7280",
} as const;

export const ACCENT = "#4f3fe3";
export const VOICE = "#1ec27a";
