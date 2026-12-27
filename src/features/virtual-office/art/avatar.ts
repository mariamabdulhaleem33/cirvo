import { shade, type HairStyle, type Look } from "../look";
import { svgMarkup, svgUrl } from "./svg";
const AVATAR_WIDTH = 48;
export const AVATAR_HEIGHT = 72;

export type AvatarView = "front" | "back" | "side";

const INK = "#2b2540";

const circle = (cx: number, cy: number, r: number, fill: string, extra = "") =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
const ellipse = (cx: number, cy: number, rx: number, ry: number, fill: string, extra = "") =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const path = (d: string, fill: string, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const stroke = (d: string, color: string, width: number, extra = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`;

const DEFS = `<defs>
<linearGradient id="light" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#160f3a" stop-opacity=".22"/></linearGradient>
<radialGradient id="round" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a1430" stop-opacity=".2"/></radialGradient>
</defs>`;

function body(look: Look, view: AvatarView): string {
  const dark = shade(look.outfit, -0.22);
  if (view === "side") {
    const torso =
      "M14.5 44C14.5 35.5 18 32 24 32C30 32 33.5 35.5 33.5 44L33.5 57C33.5 61.5 30 63 24 63C18 63 14.5 61.5 14.5 57Z";
    return (
      path(torso, look.outfit) +
      path(torso, "url(#light)") +
      stroke("M23.5 40C23 45 23.4 49 24.8 53", dark, 7) +
      circle(25.2, 55.4, 3.1, look.skin)
    );
  }
  const torso =
    "M12 44C12 35.5 16.5 32 24 32C31.5 32 36 35.5 36 44L36 57C36 61.5 32 63 24 63C16 63 12 61.5 12 57Z";
  const collar =
    view === "front"
      ? path("M18.6 33L24 40L29.4 33Z", look.skin) +
        stroke("M18.2 33.2L24 40.6L29.8 33.2", shade(look.outfit, 0.45), 1.6) +
        stroke("M24 43V61", dark, 1.2, `opacity=".55"`)
      : "";
  return (
    stroke("M12.6 40C9.4 43 8.6 48.5 9.4 53", dark, 7) +
    stroke("M35.4 40C38.6 43 39.4 48.5 38.6 53", dark, 7) +
    circle(9.6, 55.4, 3.1, look.skin) +
    circle(38.4, 55.4, 3.1, look.skin) +
    path(torso, look.outfit) +
    path(torso, "url(#light)") +
    collar
  );
}

function face(look: Look, view: AvatarView): string {
  const ear = shade(look.skin, -0.1);
  const skull = circle(24, 21, 13.5, look.skin) + circle(24, 21, 13.5, "url(#round)");
  if (view === "back") return circle(10.9, 22.5, 2.8, ear) + circle(37.1, 22.5, 2.8, ear) + skull;
  if (view === "side") {
    return (
      skull +
      ellipse(37.4, 24, 1.9, 1.5, look.skin) +
      ellipse(31.8, 22, 1.6, 2.2, INK) +
      circle(32.3, 21.2, 0.6, "#fff") +
      ellipse(29.6, 27, 2.6, 1.6, "#ff6f7d", `opacity=".3"`) +
      stroke("M32.4 28.6Q34.2 29.4 35.6 28.2", INK, 1.3) +
      circle(20.4, 23.4, 3, ear)
    );
  }
  return (
    circle(10.9, 22.5, 2.8, ear) +
    circle(37.1, 22.5, 2.8, ear) +
    skull +
    ellipse(18.8, 22, 1.7, 2.3, INK) +
    ellipse(29.2, 22, 1.7, 2.3, INK) +
    circle(19.4, 21.2, 0.65, "#fff") +
    circle(29.8, 21.2, 0.65, "#fff") +
    ellipse(15.6, 27, 2.7, 1.6, "#ff6f7d", `opacity=".3"`) +
    ellipse(32.4, 27, 2.7, 1.6, "#ff6f7d", `opacity=".3"`) +
    stroke("M20.4 28Q24 31.2 27.6 28", INK, 1.5)
  );
}

const CAP: Record<AvatarView, string> = {
  front:
    "M10.2 21C8.4 10 15.5 5 24.4 5C33.6 5 39.6 10.4 37.8 21C36.8 18.2 35.4 15.8 33.2 14.2C27.6 17 19 16.6 14.8 13.8C12.4 15.6 11 18 10.2 21Z",
  back: "M10.2 23C8 10.4 15.4 5 24 5C32.6 5 40 10.4 37.8 23C36.4 29.6 31.6 32.6 24 32.6C16.4 32.6 11.6 29.6 10.2 23Z",
  side: "M37 14.4C34.4 7.2 28 4.6 22 5C12.6 5.8 8.4 14 10.6 24.4C11.6 28.8 14 30.6 17 30.4C17.2 26 17.8 22.6 19.6 19.6C26 19.4 32.6 17.8 37 14.4Z",
};

const CURLS: Record<AvatarView, readonly (readonly [number, number, number])[]> = {
  front: [[12.4, 16, 4.8], [15.4, 10.6, 5.2], [21, 7.4, 5.6], [27.4, 7.4, 5.6], [33, 10.6, 5.2], [35.8, 16, 4.6], [11.4, 21.4, 3.4], [36.8, 21.4, 3.2]],
  back: [[13, 14, 6], [19, 8.6, 6], [28.6, 8.6, 6], [35, 14, 6], [12.6, 22, 6], [35.4, 22, 6], [18.6, 27.4, 6], [29.4, 27.4, 6], [24, 17, 9]],
  side: [[33, 11, 4.6], [27.4, 7.6, 5.4], [20.4, 7.4, 5.8], [14, 11.4, 5.8], [11.4, 18, 5.6], [13, 25, 5.4], [18, 16, 6]],
};

function hair(style: HairStyle, color: string, skin: string, view: AvatarView): [string, string] {
  const deep = shade(color, -0.22);
  const shine = stroke(
    view === "side" ? "M15.4 13.6C17.6 9.8 21 8.4 24.6 8.4" : "M14.8 12.4C17 9.4 20.4 8 23.6 8",
    "#fff",
    1.7,
    `opacity=".28"`,
  );
  const cap = path(CAP[view], color) + shine;
  switch (style) {
    case "bald":
      return ["", ellipse(view === "side" ? 27 : 19, 12.4, 4, 2.2, "#fff", `opacity=".3"`)];
    case "buzz":
      return ["", `<g opacity=".78">${path(CAP[view], color)}</g>`];
    case "short":
      return ["", cap];
    case "curly":
      return ["", CURLS[view].map(([x, y, r]) => circle(x, y, r, color)).join("") + shine];
    case "bun": {
      const [x, y] = view === "front" ? [24, 4.6] : view === "back" ? [24, 9.4] : [11.6, 7.6];
      const bun = circle(x, y, 5.6, deep) + circle(x - 1, y - 1, 4.2, color);
      return view === "back" ? ["", cap + bun] : [bun, cap];
    }
    case "ponytail":
      if (view === "back") {
        return ["", cap + path("M20 13C17 24 19 35 24 42C29 35 31 24 28 13Z", deep) + circle(24, 13.4, 3.4, color)];
      }
      return view === "front"
        ? [path("M33 8C42 10 44 22 40.4 34C37 30 36 20 33 8Z", deep), cap]
        : [path("M13 11C4 13 2 26 6 38C11 34 14 24 16 14Z", deep), cap];
    case "long":
      if (view === "back") {
        return ["", path("M10 20C8 33 8.6 42 12 46.4C19 49 29 49 36 46.4C39.4 42 40 33 38 20Z", deep) + cap];
      }
      if (view === "side") {
        return [path("M11 18C7.6 30 8 41 11.4 46C16 47 20 45 21 41L21 22Z", deep), cap];
      }
      return [
        path("M9.8 18C7.4 32 8 41 11 45.4L37 45.4C40 41 40.6 32 38.2 18Z", deep),
        cap + stroke("M10.9 19C9.9 26 10.2 32 11.6 37.6", color, 3.6) + stroke("M37.1 19C38.1 26 37.8 32 36.4 37.6", color, 3.6),
      ];
    case "hijab": {
      const shell =
        "M24 4.6C13.4 4.6 8.4 12.4 9 22C9.4 30 7.8 35.4 11 40.6C17.6 45 30.4 45 37 40.6C40.2 35.4 38.6 30 39 22C39.6 12.4 34.6 4.6 24 4.6Z";
      const fold = stroke("M13 36C19 41 30 40.6 36 33.6", deep, 1.7, `opacity=".7"`);
      if (view === "back") {
        return ["", path(shell, color) + path(shell, "url(#light)") + stroke("M15 34C20 38 28 38 33 34", deep, 1.6, `opacity=".6"`)];
      }
      const cx = view === "side" ? 29.4 : 24;
      const rx = view === "side" ? 8 : 9.8;
      const opening = `<ellipse cx="${cx}" cy="22" rx="${rx}" ry="11.2"/>`;
      return [
        "",
        `<mask id="opening"><rect width="48" height="72" fill="#fff"/><g fill="#000">${opening}</g></mask>` +
          `<g mask="url(#opening)">${path(shell, color)}${path(shell, "url(#light)")}${fold}</g>` +
          `<path d="M${cx - rx + 1.6} 16.4C${cx - 4} 11.6 ${cx + 4} 11.6 ${cx + rx - 1.6} 16.4C${cx + 4} 14 ${cx - 4} 14 ${cx - rx + 1.6} 16.4Z" fill="${shade(skin, -0.3)}" opacity=".35"/>`,
      ];
    }
  }
}

const FEET = ellipse(18.6, 65.6, 5, 3.1, INK) + ellipse(29.4, 65.6, 5, 3.1, INK);

function figure(look: Look, view: AvatarView, feet: boolean): string {
  const [behind, inFront] = hair(look.hair, look.hairColor, look.skin, view);
  const head = look.face
    ? circle(24, 20, 14, shade(look.outfit, 0.75)) +
      `<text x="24" y="28" font-size="22" text-anchor="middle">${escapeText(look.face)}</text>`
    : face(look, view) + inFront;
  return DEFS + (feet ? FEET : "") + (look.face ? "" : behind) + body(look, view) + head;
}

const escapeText = (value: string) =>
  [...value].slice(0, 8).join("").replace(/[<>&]/g, "");

export function avatarMarkup(look: Look, view: AvatarView, scale: number): string {
  return svgMarkup(AVATAR_WIDTH, AVATAR_HEIGHT, figure(look, view, false), scale);
}

export function avatarFigureUrl(look: Look, view: AvatarView): string {
  return svgUrl(svgMarkup(AVATAR_WIDTH, AVATAR_HEIGHT, figure(look, view, true), 4));
}

export function avatarPortraitUrl(look: Look): string {
  const markup =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 0 44 44" width="176" height="176">` +
    `<rect x="2" width="44" height="44" fill="${shade(look.outfit, 0.72)}"/>` +
    figure(look, "front", false) +
    `</svg>`;
  return svgUrl(markup);
}
