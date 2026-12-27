import { TILE, type Art } from "./svg";

export type Facing = "down" | "up" | "left" | "right";

interface Tone {
  top: string;
  side: string;

  soft: string;
}

const WOOD: Tone = { top: "#efcda3", side: "#c8986a", soft: "#f8e2c6" };
const WALNUT: Tone = { top: "#c08a5c", side: "#8f5f3d", soft: "#d9ab80" };
const CREAM: Tone = { top: "#f8f6ff", side: "#cbc5e6", soft: "#ffffff" };
const VIOLET: Tone = { top: "#8a76f5", side: "#5d49c9", soft: "#a596ff" };
const OCEAN: Tone = { top: "#4c9bf0", side: "#2c69bd", soft: "#7dbcff" };
const NAVY: Tone = { top: "#59639f", side: "#363e74", soft: "#7a85c4" };

const rect = (x: number, y: number, w: number, h: number, r: number, fill: string, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const oval = (cx: number, cy: number, rx: number, ry: number, fill: string, extra = "") =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const line = (d: string, color: string, width: number, extra = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

function box(x: number, y: number, w: number, d: number, h: number, tone: Tone, r = 5): string {
  return (
    rect(x, y - h, w, d + h, r, tone.side) +
    rect(x, y - h, w, d + h, r, "url(#front)") +
    rect(x, y - h, w, d, r, tone.top) +
    rect(x, y - h, w, d, r, "url(#sheen)")
  );
}

function drum(cx: number, cy: number, rx: number, ry: number, h: number, tone: Tone): string {
  const wall = `M${cx - rx} ${cy - h}V${cy}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}V${cy - h}Z`;
  return (
    `<path d="${wall}" fill="${tone.side}"/><path d="${wall}" fill="url(#front)"/>` +
    oval(cx, cy - h, rx, ry, tone.top) +
    oval(cx, cy - h, rx, ry, "url(#sheen)")
  );
}

const shadow = (x: number, y: number, w: number, h: number, r = 10) =>
  rect(x, y, w, h, r, "#12103a", `opacity=".34" filter="url(#blur)"`);

const DEFS = `<defs>
<filter id="blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.4"/></filter>
<linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1446" stop-opacity="0"/><stop offset="1" stop-color="#1a1446" stop-opacity=".26"/></linearGradient>
<linearGradient id="screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7e68ff"/><stop offset=".55" stop-color="#2f8bff"/><stop offset="1" stop-color="#2ad4ee"/></linearGradient>
<radialGradient id="lamp"><stop offset="0" stop-color="#ffe3a1" stop-opacity=".75"/><stop offset=".45" stop-color="#ffd27a" stop-opacity=".28"/><stop offset="1" stop-color="#ffc75f" stop-opacity="0"/></radialGradient>
</defs>`;

const monitor = (x: number, y: number) =>
  oval(x, y, 9, 3, "#8f97c4") +
  rect(x - 2, y - 9, 4, 9, 1, "#a9b0d6") +
  rect(x - 19, y - 33, 38, 26, 3.5, "#232a55") +
  rect(x - 16.6, y - 30.6, 33.2, 20.6, 2, "url(#screen)") +
  line(`M${x - 12} ${y - 25}H${x - 1}M${x - 12} ${y - 20.6}H${x + 6}`, "#fff", 1.7, `opacity=".75"`);

const laptop = (x: number, y: number) =>
  rect(x - 8, y - 4, 16, 9, 2, "#c4caea") + rect(x - 8, y - 14, 16, 11, 2, "#2a315f") +
  rect(x - 6.4, y - 12.4, 12.8, 7.8, 1, "url(#screen)");

const mug = (x: number, y: number, color: string) =>
  drum(x, y, 3.4, 2.2, 5, { top: "#6b4530", side: color, soft: color }) +
  `<circle cx="${x + 4.4}" cy="${y - 2.6}" r="1.9" fill="none" stroke="${color}" stroke-width="1.3"/>`;

const paper = (x: number, y: number, turn: number) =>
  `<g transform="rotate(${turn} ${x} ${y})">` + rect(x - 5.5, y - 7, 11, 14, 1.2, "#fff") +
  line(`M${x - 3} ${y - 3.4}H${x + 3}M${x - 3} ${y}H${x + 3}M${x - 3} ${y + 3.4}H${x + 1}`, "#a9b2dd", 1) + `</g>`;

const leaves = (cx: number, cy: number, size: number) => {
  const leaf = (angle: number, length: number, color: string) =>
    `<path transform="rotate(${angle} ${cx} ${cy})" fill="${color}" d="M${cx} ${cy}C${cx - 6 * size} ${cy - length * 0.4} ${cx - 4 * size} ${cy - length * 0.9} ${cx} ${cy - length}C${cx + 4 * size} ${cy - length * 0.9} ${cx + 6 * size} ${cy - length * 0.4} ${cx} ${cy}Z"/>`;
  return (
    [-78, -46, 46, 78].map((angle) => leaf(angle, 21 * size, "#1f7a55")).join("") +
    [-60, -22, 22, 60].map((angle) => leaf(angle, 24 * size, "#2f9e6e")).join("") +
    [-34, 0, 34].map((angle) => leaf(angle, 20 * size, "#4cc38a")).join("")
  );
};

const desk = (turned: boolean) =>
  turned
    ? shadow(9, 14, 32, 78) + box(8, 8, 32, 80, 20, WOOD) +
      rect(12, -4, 6, 40, 2.4, "#232a55") + rect(18, -2, 9, 36, 2, "#39c6f4", `opacity=".25"`) +
      rect(28, 4, 7, 22, 2, "#f4f4ff") + paper(24, 52, 82) + mug(31, 66, "#ff7a8a")
    : shadow(5, 16, 86, 28) + box(4, 10, 88, 30, 20, WOOD) + monitor(48, 0) +
      rect(36, 5, 24, 7, 2, "#f4f4ff") + oval(67, 9, 2.6, 3.4, "#f4f4ff") +
      paper(18, 4, -10) + mug(82, 5, "#ff7a8a");

const meetingTable = (w: number, h: number) =>
  shadow(8, 16, w - 16, h - 24, 24) + box(6, 10, w - 12, h - 22, 17, WOOD, 24) +
  rect(12, -1, w - 24, h - 34, 19, "none", `stroke="${WOOD.soft}" stroke-width="2"`) +
  (w > h
    ? laptop(34, 18) + laptop(w - 34, 48) + paper(w - 40, 14, 8) + paper(40, 48, -8)
    : laptop(32, 26) + laptop(w - 32, h - 44) + paper(w - 32, 30, 10) + paper(32, h - 46, -8)) +
  drum(w / 2, h / 2 - 11, 7, 4.4, 7, CREAM) + leaves(w / 2, h / 2 - 17, 0.62);

const coffeeTable = shadow(8, 18, 32, 22, 14) + drum(24, 30, 18, 12.5, 11, CREAM) +
  mug(16.5, 20, "#7e68ff") + drum(29, 19, 5, 3.2, 5, WOOD) + leaves(29, 15, 0.46);

function seat(length: number, facing: Facing, tone: Tone, pillow: string): string {
  const cushion = (x: number, y: number, w: number, h: number) =>
    rect(x, y, w, h, 5, tone.soft) + rect(x, y, w, h, 5, "url(#sheen)");
  const count = length > 60 ? 2 : 1;
  if (facing === "down") {
    const width = (length - 30) / count;
    return (
      shadow(4, 12, length - 8, 32) + box(4, 6, length - 8, 13, 27, tone, 7) +
      box(9, 14, length - 18, 28, 14, tone, 5) +
      Array.from({ length: count }, (_, i) => cushion(15.5 + i * width, 2, width - 1, 23)).join("") +
      box(3, 10, 13, 33, 21, tone, 6) + box(length - 16, 10, 13, 33, 21, tone, 6) +
      `<g transform="rotate(-12 ${length - 25} 0)">${rect(length - 33, -8, 15, 15, 4, pillow)}</g>`
    );
  }
  if (facing === "up") {
    const width = (length - 30) / count;
    return (
      shadow(4, 12, length - 8, 32) + box(9, 8, length - 18, 28, 14, tone, 5) +
      Array.from({ length: count }, (_, i) => cushion(15.5 + i * width, -4, width - 1, 20)).join("") +
      box(3, 6, 13, 34, 21, tone, 6) + box(length - 16, 6, 13, 34, 21, tone, 6) +
      box(4, 29, length - 8, 13, 27, tone, 7)
    );
  }
  const height = (length - 32) / count;
  const right =
    shadow(4, 12, 40, length - 16) + box(4, 6, 38, 12, 21, tone, 6) + box(10, 12, 33, length - 26, 14, tone, 5) +
    Array.from({ length: count }, (_, i) => cushion(17, 4 + i * height, 23, height - 1)).join("") +
    box(3, 6, 13, length - 14, 27, tone, 7) + box(4, length - 18, 39, 13, 21, tone, 6);
  return facing === "right" ? right : `<g transform="matrix(-1 0 0 1 48 0)">${right}</g>`;
}

function chair(facing: Facing): string {
  const base =
    oval(24, 37, 13, 5.5, "#12103a", `opacity=".3" filter="url(#blur)"`) +
    line("M24 28V35M24 35L13 38M24 35L35 38M24 35L17 41M24 35L31 41", "#8f97c4", 2.6) +
    [13, 35].map((x) => oval(x, 39, 2, 1.8, "#2a315f")).join("") +
    [17, 31].map((x) => oval(x, 42, 2, 1.8, "#2a315f")).join("");
  const pad = rect(11, 11, 26, 20, 8, NAVY.side) + rect(11, 9, 26, 18, 8, NAVY.top) + rect(11, 9, 26, 18, 8, "url(#sheen)");
  if (facing === "down") {
    return base + rect(13, -14, 22, 27, 8, NAVY.side) + rect(14.5, -12, 19, 23, 7, NAVY.soft) + pad;
  }
  if (facing === "up") {
    return base + pad + rect(13, 0, 22, 27, 8, NAVY.side) + rect(13, 0, 22, 27, 8, "url(#front)") + rect(13, 0, 22, 5, 3, NAVY.soft);
  }
  const right = base + pad + rect(8, -8, 9, 32, 4.5, NAVY.side) + rect(12.5, -6, 4.5, 28, 2.2, NAVY.soft);
  return facing === "right" ? right : `<g transform="matrix(-1 0 0 1 48 0)">${right}</g>`;
}

const plant = shadow(12, 30, 24, 14, 8) +
  `<path d="M14.5 24H33.5L31 41Q24 45 17 41Z" fill="${CREAM.side}"/><path d="M14.5 24H33.5L31 41Q24 45 17 41Z" fill="url(#front)"/>` +
  oval(24, 24, 10.5, 4.6, CREAM.top) + oval(24, 24, 8, 3.2, "#5a3d2b") + leaves(24, 24, 1.42);

const lamp = oval(24, -8, 42, 36, "url(#lamp)") + shadow(14, 34, 20, 9, 5) + drum(24, 40, 9, 4, 3, NAVY) +
  rect(22.9, -10, 2.2, 47, 1, "#8f97c4") +
  `<path d="M14.5 -30H33.5L39 -9Q24 -3 9 -9Z" fill="#fff1cf"/><path d="M14.5 -30H33.5L39 -9Q24 -3 9 -9Z" fill="url(#sheen)"/>` +
  oval(24, -30, 9.5, 2.6, "#ffe6ad");

const coffeeMachine = shadow(5, 16, 38, 28) + box(4, 12, 40, 30, 22, CREAM) + line("M24 24V39M12 31H18M30 31H36", "#b5add8", 1.6) +
  rect(9, -34, 21, 34, 4, "#2a315f") + rect(9, -34, 21, 7, 3.5, "#414a85") + rect(12, -25, 15, 6, 1.6, "url(#screen)") +
  rect(17, -16, 5, 5, 1, "#8f97c4") + rect(11, -3, 17, 3, 1, "#414a85") + mug(19.5, -2.6, "#ffffff") +
  mug(37, 5, "#7e68ff") + mug(36, -3, "#1aa5d3");

const BOOKS = ["#ff7a8a", "#7e68ff", "#ffc857", "#2f8bff", "#33b083", "#f2efff", "#ff9f5a", "#1aa5d3"];

function bookshelf(turned: boolean): string {
  if (turned) return shadow(8, 14, 30, 78) + box(8, 8, 28, 82, 46, WALNUT, 4);
  const row = (y: number, seed: number) => {
    let out = "";
    let x = 11;
    for (let i = seed; x < 80; i++) {
      const width = 4 + (i * 7) % 4;
      const height = 12 + (i * 5) % 5;
      if (i % 7 !== 6) out += rect(x, y - height, width, height, 1, BOOKS[i % BOOKS.length]);
      x += width + 0.8;
    }
    return out;
  };
  return (
    shadow(6, 16, 84, 22) + box(4, 8, 88, 26, 48, WALNUT, 4) +
    rect(8, -11, 80, 42, 2, "#5f3d27") + row(8, 1) + rect(8, 8, 80, 3, 0, WALNUT.top) + row(28.6, 4) + rect(8, 28.6, 80, 2.6, 0, WALNUT.top)
  );
}

const whiteboard = (turned: boolean) =>
  turned
    ? shadow(16, 14, 18, 78) + box(18, 8, 12, 82, 40, CREAM, 4)
    : shadow(8, 28, 80, 12) + line("M18 8V38M78 8V38M12 39H24M72 39H84", "#8f97c4", 3) +
      rect(4, -36, 88, 50, 5, "#aeb6e2") + rect(7, -33, 82, 44, 3, "#fbfcff") +
      line("M14 -24C20 -30 26 -18 34 -24M14 -14H36M14 -7H30", "#7e68ff", 2) +
      line("M46 4V-12M54 4V-20M62 4V-8M42 4H68", "#2f8bff", 3) +
      rect(73, -28, 11, 11, 1.5, "#ffd76a") + rect(73, -14, 11, 11, 1.5, "#ff9aa8") + rect(10, 11, 76, 4, 2, "#8f97c4");

const rug = (w: number, h: number) =>
  rect(4, 5, w - 8, h - 10, Math.min(w, h) / 2.4, "#8573e6") +
  rect(10, 11, w - 20, h - 22, Math.min(w, h) / 2.8, "none", `stroke="#b8abff" stroke-width="2.4"`) +
  rect(17, 18, w - 34, h - 36, Math.min(w, h) / 3.4, "#7463d6");

export interface FurnitureKind {
  kind: string;
  name: readonly [en: string, ar: string];
  w: number;
  h: number;
  solid: boolean;
}

export const FURNITURE: readonly FurnitureKind[] = [
  { kind: "desk", name: ["Desk", "مكتب"], w: 2, h: 1, solid: true },
  { kind: "chair", name: ["Chair", "كرسي"], w: 1, h: 1, solid: false },
  { kind: "meeting_table", name: ["Meeting table", "طاولة اجتماعات"], w: 3, h: 2, solid: true },
  { kind: "whiteboard", name: ["Whiteboard", "سبورة"], w: 2, h: 1, solid: true },
  { kind: "sofa", name: ["Sofa", "كنبة"], w: 2, h: 1, solid: true },
  { kind: "armchair", name: ["Armchair", "كرسي بذراعين"], w: 1, h: 1, solid: true },
  { kind: "coffee_table", name: ["Coffee table", "طاولة قهوة"], w: 1, h: 1, solid: true },
  { kind: "rug", name: ["Rug", "سجادة"], w: 3, h: 2, solid: false },
  { kind: "bookshelf", name: ["Bookshelf", "مكتبة"], w: 2, h: 1, solid: true },
  { kind: "plant", name: ["Plant", "نبتة"], w: 1, h: 1, solid: true },
  { kind: "lamp", name: ["Lamp", "مصباح"], w: 1, h: 1, solid: true },
  { kind: "coffee_machine", name: ["Coffee machine", "ماكينة قهوة"], w: 1, h: 1, solid: true },
];

function draw(kind: string, w: number, h: number, turned: boolean, facing: Facing): string {
  switch (kind) {
    case "desk": return desk(turned);
    case "meeting_table": return meetingTable(w, h);
    case "coffee_table": return coffeeTable;
    case "sofa": return seat(Math.max(w, h), facing, VIOLET, "#2ad4ee");
    case "armchair": return seat(TILE, facing, OCEAN, "#ffd76a");
    case "chair": return chair(facing);
    case "plant": return plant;
    case "lamp": return lamp;
    case "coffee_machine": return coffeeMachine;
    case "bookshelf": return bookshelf(turned);
    case "whiteboard": return whiteboard(turned);
    case "rug": return rug(w, h);
    default: return shadow(5, 12, w - 10, h - 16) + box(4, 10, w - 8, h - 18, 18, CREAM);
  }
}

const ABOVE = 60;
const AROUND = 24;

export function furnitureArt(
  piece: { kind: string; w: number; h: number; rotated: boolean },
  facing: Facing = "down",
): Art {
  const w = piece.w * TILE;
  const h = piece.h * TILE;
  return {
    body: `${DEFS}<g transform="translate(${AROUND} ${ABOVE})">${draw(piece.kind, w, h, piece.rotated, facing)}</g>`,
    width: w + AROUND * 2,
    height: h + ABOVE + 8,
    offsetX: -AROUND,
    offsetY: -ABOVE,
  };
}
