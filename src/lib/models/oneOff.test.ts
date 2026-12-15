import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { cutAppearance, cutOneOffs } from "./oneOff";
import type { CharacterReference, ModelImage } from "./index";

async function png(width: number, height: number): Promise<ModelImage> {
  const data = await sharp({ create: { width, height, channels: 3, background: "#808080" } })
    .png()
    .toBuffer();
  return { mimeType: "image/png", data: new Uint8Array(data) };
}

describe("cutAppearance", () => {
  it("cuts a padded WebP around the box", async () => {
    const out = await cutAppearance(await png(400, 200), { x: 0.25, y: 0.25, w: 0.5, h: 0.5 });
    expect(out?.mimeType).toBe("image/webp");
    const meta = await sharp(out!.data).metadata();
    // 0.5 wide plus 12% padding on each side of 400px, and the same for 200px high
    expect(meta.width).toBe(248);
    expect(meta.height).toBe(124);
  });

  it("keeps the cut inside the image when the box touches an edge", async () => {
    const out = await cutAppearance(await png(200, 200), { x: 0, y: 0, w: 1, h: 1 });
    const meta = await sharp(out!.data).metadata();
    expect(meta.width).toBe(200);
    expect(meta.height).toBe(200);
  });

  it("refuses boxes that are out of range, not finite or too small", async () => {
    const image = await png(200, 200);
    expect(await cutAppearance(image, { x: -0.1, y: 0, w: 0.5, h: 0.5 })).toBeNull();
    expect(await cutAppearance(image, { x: 0, y: 0, w: 1.5, h: 0.5 })).toBeNull();
    expect(await cutAppearance(image, { x: Number.NaN, y: 0, w: 0.5, h: 0.5 })).toBeNull();
    expect(await cutAppearance(image, { x: 0, y: 0, w: 0.02, h: 0.5 })).toBeNull();
  });

  it("returns null when the image can't be read", async () => {
    const junk: ModelImage = { mimeType: "image/png", data: new Uint8Array([1, 2, 3]) };
    expect(await cutAppearance(junk, { x: 0.1, y: 0.1, w: 0.5, h: 0.5 })).toBeNull();
  });

  it("returns null when the cut would be tiny", async () => {
    expect(await cutAppearance(await png(100, 100), { x: 0.1, y: 0.1, w: 0.05, h: 0.05 })).toBeNull();
  });
});

describe("cutOneOffs", () => {
  it("cuts a one-off's earlier panel and drops its box", async () => {
    const image = await png(400, 400);
    const ref = { oneOff: true, image, box: { x: 0.2, y: 0.2, w: 0.4, h: 0.4 } } as unknown as CharacterReference;
    const [out] = await cutOneOffs([ref]);
    expect(out.image?.mimeType).toBe("image/webp");
    expect("box" in out).toBe(false);
  });

  it("leaves references without a box, an image, or a one-off flag alone", async () => {
    const image = await png(200, 200);
    const noBox = { oneOff: true, image } as unknown as CharacterReference;
    const regular = { image, box: { x: 0.1, y: 0.1, w: 0.5, h: 0.5 } } as unknown as CharacterReference;
    const [a, b] = await cutOneOffs([noBox, regular]);
    expect(a).toBe(noBox);
    expect(b).toBe(regular);
  });

  it("keeps the original when the box can't be cut", async () => {
    const image = await png(200, 200);
    const ref = { oneOff: true, image, box: { x: 0, y: 0, w: 0.01, h: 0.01 } } as unknown as CharacterReference;
    const [out] = await cutOneOffs([ref]);
    expect(out).toBe(ref);
  });
});
