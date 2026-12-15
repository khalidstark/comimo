import { describe, expect, it } from "vitest";
import { alphaBox, dropSpecks } from "./assemble";

function image(width: number, height: number, opaque: [number, number][]) {
  const data = Buffer.alloc(width * height * 4);
  for (const [x, y] of opaque) data[(y * width + x) * 4 + 3] = 255;
  return { data, width, height };
}

describe("alphaBox", () => {
  it("returns null for a fully transparent image", () => {
    expect(alphaBox(image(4, 4, []))).toBeNull();
  });

  it("boxes the opaque pixels", () => {
    expect(alphaBox(image(8, 8, [[2, 3], [5, 6]]))).toEqual({ x0: 2, y0: 3, x1: 5, y1: 6, w: 4, h: 4 });
  });
});

describe("dropSpecks", () => {
  it("clears islands smaller than the minimum and keeps larger ones", () => {
    const big: [number, number][] = [];
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) big.push([x, y]);
    const img = image(10, 10, [...big, [8, 8]]);
    dropSpecks(img, 4);
    expect(alphaBox(img)).toEqual({ x0: 0, y0: 0, x1: 2, y1: 2, w: 3, h: 3 });
  });
});
