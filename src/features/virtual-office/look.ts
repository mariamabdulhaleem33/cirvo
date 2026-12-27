import type { AvatarLook } from "./types";

export const OUTFITS = [
  "#7e68ff", "#2f8bff", "#1aa5d3", "#0f7b54", "#0e7490", "#994708", "#a72525", "#4f3fe3",
] as const;
export const SKINS = ["#f6d7bf", "#eac09a", "#d39a6a", "#a86b43", "#7a4a2c", "#4e2f1c"] as const;
export const HAIR_COLORS = [
  "#1f1a17", "#4a2f1d", "#8a5a2b", "#c99a5b", "#e3c27a", "#9a9a9a", "#b5452f", "#2f4fa8",
] as const;
export const HAIR_STYLES = [
  "short", "buzz", "curly", "long", "bun", "ponytail", "hijab", "bald",
] as const;
export type HairStyle = (typeof HAIR_STYLES)[number];

export interface Look {
  outfit: string;
  skin: string;
  hair: HairStyle;
  hairColor: string;

  face: string | null;
}

const HEX = /^#[0-9a-f]{6}$/i;
const color = (value: string | null | undefined, fallback: string) =>
  value && HEX.test(value) ? value : fallback;

export function lookOf(id: string, avatar: AvatarLook | null | undefined): Look {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  hash = Math.abs(hash);
  const style = HAIR_STYLES.find((option) => option === avatar?.hair);
  return {
    outfit: color(avatar?.color, OUTFITS[hash % 8]),
    skin: color(avatar?.skin, SKINS[(hash >> 3) % 6]),
    hair: style ?? HAIR_STYLES[(hash >> 6) % 6],
    hairColor: color(avatar?.hair_color, HAIR_COLORS[(hash >> 9) % 5]),
    face: avatar?.face || null,
  };
}

export function shade(hex: string, amount: number): string {
  const value = parseInt(hex.slice(1), 16);
  const target = amount > 0 ? 255 : 0;
  const mix = (channel: number) =>
    Math.round(channel + (target - channel) * Math.abs(amount))
      .toString(16)
      .padStart(2, "0");
  return `#${mix((value >> 16) & 255)}${mix((value >> 8) & 255)}${mix(value & 255)}`;
}
