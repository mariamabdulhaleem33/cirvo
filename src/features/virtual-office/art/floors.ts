import { TILE, svgMarkup } from "./svg";

export const FLOORS = ["wood", "carpet", "tiles", "stone", "grass"] as const;
export type FloorKind = (typeof FLOORS)[number];

export const PATTERN = TILE * 2;

const rect = (x: number, y: number, w: number, h: number, fill: string, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;

const tuft = (x: number, y: number, color: string) =>
  `<path d="M${x} ${y}q-1-5-4-7M${x} ${y}q0-6 1-9M${x} ${y}q2-4 5-6" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/>`;

function pattern(kind: FloorKind): string {
  switch (kind) {
    case "wood": {
      let out = "";
      for (let row = 0; row < 4; row++) {
        const joint = row % 2 ? 22 : 66;
        out += rect(0, row * 24, joint, 24, row % 3 ? "#eacda5" : "#e4c498");
        out += rect(joint, row * 24, PATTERN - joint, 24, row % 2 ? "#e6c79c" : "#edd3ae");
        out += rect(0, row * 24, PATTERN, 1.2, "#cfa97b") + rect(joint, row * 24, 1.2, 24, "#cfa97b");
      }
      return out;
    }
    case "carpet": {
      let out = rect(0, 0, PATTERN, PATTERN, "#b9b1f0");
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          out += rect(x * 12 + (y % 2 ? 6 : 0) + 1.5, y * 12 + 4, 5, 2, y % 2 ? "#a79dea" : "#c9c2f7", `rx="1"`);
        }
      }
      return out;
    }
    case "tiles":
      return (
        rect(0, 0, PATTERN, PATTERN, "#f4f6fe") +
        rect(0, 0, TILE, TILE, "#e7ebf9") +
        rect(TILE, TILE, TILE, TILE, "#e7ebf9") +
        rect(0, 0, PATTERN, 1.4, "#cfd6ec") +
        rect(0, TILE, PATTERN, 1.4, "#cfd6ec") +
        rect(0, 0, 1.4, PATTERN, "#cfd6ec") +
        rect(TILE, 0, 1.4, PATTERN, "#cfd6ec")
      );
    case "stone":
      return (
        rect(0, 0, PATTERN, PATTERN, "#b3bacb") +
        rect(1.5, 1.5, 61, 45, "#d3d8e4", `rx="4"`) +
        rect(65.5, 1.5, 29, 45, "#c9cfdd", `rx="4"`) +
        rect(1.5, 49.5, 29, 45, "#cdd3e0", `rx="4"`) +
        rect(33.5, 49.5, 61, 45, "#d8dde8", `rx="4"`)
      );
    case "grass":
      return (
        rect(0, 0, PATTERN, PATTERN, "#a9d99c") +
        `<ellipse cx="26" cy="70" rx="24" ry="14" fill="#b6e2a9"/><ellipse cx="72" cy="24" rx="20" ry="12" fill="#9fd191"/>` +
        tuft(18, 24, "#7fbd70") + tuft(62, 44, "#86c377") + tuft(34, 86, "#7fbd70") + tuft(84, 78, "#8cc87e")
      );
  }
}

export function floorMarkup(kind: FloorKind): string {
  return svgMarkup(PATTERN, PATTERN, pattern(kind), 2);
}

export function gridMarkup(color: string, line: string): string {
  return svgMarkup(
    PATTERN,
    PATTERN,
    rect(0, 0, PATTERN, PATTERN, color) +
      [0, TILE]
        .map((at) => rect(0, at, PATTERN, 1.2, line) + rect(at, 0, 1.2, PATTERN, line))
        .join(""),
    2,
  );
}
