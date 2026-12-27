export const TILE = 48;

export interface Art {
  body: string;
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
}

export function svgMarkup(width: number, height: number, body: string, scale = 1): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width * scale}" height="${height * scale}"` +
    ` viewBox="0 0 ${width} ${height}">${body}</svg>`
  );
}

export function svgUrl(markup: string): string {
  return `data:image/svg+xml,${encodeURIComponent(markup)}`;
}
