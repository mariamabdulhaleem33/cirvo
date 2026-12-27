import type { OfficeMapConfig } from "@/types/api";

type Piece = NonNullable<OfficeMapConfig["furniture"]>[number];

const piece = (kind: string, x: number, y: number, w = 1, h = 1, solid = true, rotated = false): Piece => ({
  kind,
  x,
  y,
  w,
  h,
  rotated,
  solid,
});

const workplace = (x: number, y: number): Piece[] => [
  piece("desk", x, y, 2, 1),
  piece("chair", x, y + 1, 1, 1, false),
];

export const STARTER_MAP: OfficeMapConfig = {
  width: 24,
  height: 18,
  spawn: { x: 12, y: 9 },
  obstacles: [],
  theme: "midnight",
  furniture: [
    piece("plant", 0, 6),
    ...workplace(2, 6),
    ...workplace(5, 6),
    ...workplace(2, 10),
    ...workplace(5, 10),
    piece("plant", 0, 11),

    piece("bookshelf", 9, 5, 2, 1),
    piece("coffee_machine", 11, 5),
    piece("plant", 14, 5),
    piece("chair", 11, 10, 1, 1, false),
    piece("meeting_table", 10, 11, 3, 2),
    piece("chair", 10, 13, 1, 1, false),
    piece("chair", 12, 13, 1, 1, false),

    piece("lamp", 16, 6),
    piece("sofa", 17, 6, 2, 1),
    piece("rug", 17, 7, 3, 2, false),
    piece("coffee_table", 18, 8),
    piece("armchair", 20, 7, 1, 1, true, true),
    piece("whiteboard", 17, 10, 2, 1),
    piece("plant", 23, 6),
    piece("plant", 23, 11),
  ],
};
