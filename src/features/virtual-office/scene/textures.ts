import { CanvasSource, Texture } from "pixi.js";
import { svgUrl } from "../art/svg";

const cache = new Map<string, Promise<Texture>>();

export function svgTexture(markup: string, resolution: number): Promise<Texture> {
  let texture = cache.get(markup);
  if (!texture) {
    texture = rasterize(markup, resolution);
    cache.set(markup, texture);
  }
  return texture;
}

async function rasterize(markup: string, resolution: number): Promise<Texture> {
  const image = new Image();
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = reject;
    image.src = svgUrl(markup);
  });
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  canvas.getContext("2d")!.drawImage(image, 0, 0);
  return new Texture({
    source: new CanvasSource({ resource: canvas, resolution, autoGenerateMipmaps: true }),
  });
}
