// Pictures as plain RGBA pixels, in JavaScript: no native libraries, so it runs anywhere the core does.
// JPEG through jpeg-js and PNG through pngjs (both bundled). From EDGEfab's core/pixels.ts, the parts EDGEnpc uses.

import * as jpeg from "jpeg-js";
import { PNG } from "pngjs";

export interface Pixels {
  width: number;
  height: number;
  /** RGBA, 4 bytes a pixel, rows top to bottom. */
  data: Uint8Array;
}

export class PixelsError extends Error {}

/** Reads a JPEG or PNG. */
export function decode(bytes: Uint8Array, mime: string): Pixels {
  if (mime === "image/jpeg" || (bytes[0] === 0xff && bytes[1] === 0xd8)) {
    const j = jpeg.decode(bytes, { useTArray: true, formatAsRGBA: true, maxMemoryUsageInMB: 2048, maxResolutionInMP: 200 });
    return { width: j.width, height: j.height, data: j.data };
  }
  if (mime === "image/png" || (bytes[0] === 0x89 && bytes[1] === 0x50)) {
    const p = PNG.sync.read(Buffer.from(bytes));
    return { width: p.width, height: p.height, data: new Uint8Array(p.data.buffer, p.data.byteOffset, p.data.length) };
  }
  throw new PixelsError(`EDGEnpc can't read ${mime || "this kind of"} picture yet (only JPEG and PNG).`);
}

export function encodePng(img: Pixels): Buffer {
  const p = new PNG({ width: img.width, height: img.height });
  Buffer.from(img.data.buffer, img.data.byteOffset, img.data.length).copy(p.data);
  return PNG.sync.write(p, { deflateLevel: 6 });
}

/** A part of a picture, as its own picture. */
export function crop(img: Pixels, x: number, y: number, width: number, height: number): Pixels {
  const out = new Uint8Array(width * height * 4);
  for (let row = 0; row < height; row++) {
    const from = ((y + row) * img.width + x) * 4;
    out.set(img.data.subarray(from, from + width * 4), row * width * 4);
  }
  return { width, height, data: out };
}
