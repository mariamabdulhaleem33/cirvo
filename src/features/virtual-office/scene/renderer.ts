import { autoDetectRenderer, type Renderer } from "pixi.js";

export async function createRenderer(host: HTMLElement): Promise<Renderer> {
  const renderer = await autoDetectRenderer({
    preference: "webgl",
    width: Math.max(1, host.clientWidth),
    height: Math.max(1, host.clientHeight),
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    background: "#12153a",
  });
  renderer.canvas.style.display = "block";
  renderer.canvas.style.touchAction = "none";
  return renderer;
}
