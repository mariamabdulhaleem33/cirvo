import { Container, Graphics, Text } from "pixi.js";

const FONT = 'Inter, "Readex Pro", "Segoe UI", Tahoma, sans-serif';

export interface LabelOptions {
  fill: string;
  color?: string;

  dot?: string;
  locked?: boolean;
  size?: number;
}

const shorten = (value: string) => {
  const letters = [...value];
  return letters.length > 22 ? `${letters.slice(0, 21).join("")}…` : value;
};

export function createLabel(value: string, options: LabelOptions): Container {
  const { fill, color = "#ffffff", dot, locked = false, size = 12 } = options;
  const text = new Text({
    text: shorten(value),
    style: { fontFamily: FONT, fontSize: size, fontWeight: "600", fill: color },
    resolution: Math.max(2, window.devicePixelRatio || 1),
  });
  const mark = dot || locked ? size + 3 : 0;
  const width = text.width + mark + 16;
  const height = size + 10;
  const left = -width / 2;

  const shape = new Graphics()
    .roundRect(left, -height / 2, width, height, height / 2)
    .fill({ color: fill, alpha: 0.92 });
  if (dot) {
    shape.circle(left + 12, 0, 4).fill(dot).stroke({ width: 1.5, color: "#ffffff" });
  }
  if (locked) {
    shape
      .roundRect(left + 8, -2, 9, 7, 1.5)
      .fill(color)
      .moveTo(left + 10, -2)
      .arc(left + 12.5, -2.5, 2.5, Math.PI, 0)
      .lineTo(left + 15, -2)
      .stroke({ width: 1.6, color });
  }
  text.anchor.set(0, 0.5);
  text.position.set(left + 8 + mark, 0);

  const label = new Container();
  label.addChild(shape, text);
  return label;
}
