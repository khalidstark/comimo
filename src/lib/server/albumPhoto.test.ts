import sharp from "sharp";
import { describe, expect, it } from "vitest";
import {
  ALBUM_PHOTO_SIDE,
  AlbumPhotoError,
  MAX_ALBUM_PHOTO_BYTES,
  processAlbumPhoto,
  sniffAlbumPhoto,
} from "./albumPhoto";

const bytes = (...values: number[]) => new Uint8Array(values);
const ascii = (text: string) => Array.from(text, (c) => c.charCodeAt(0));

describe("sniffAlbumPhoto", () => {
  it("recognises JPEG, PNG and WebP by their first bytes", () => {
    expect(sniffAlbumPhoto(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe("image/jpeg");
    expect(sniffAlbumPhoto(bytes(0x89, ...ascii("PNG"), 0x0d, 0x0a, 0x1a, 0x0a))).toBe("image/png");
    expect(sniffAlbumPhoto(bytes(...ascii("RIFF"), 0, 0, 0, 0, ...ascii("WEBP")))).toBe("image/webp");
  });

  it("recognises HEIC only for known HEIF brands", () => {
    expect(sniffAlbumPhoto(bytes(0, 0, 0, 0, ...ascii("ftyp"), ...ascii("heic")))).toBe("image/heic");
    expect(sniffAlbumPhoto(bytes(0, 0, 0, 0, ...ascii("ftyp"), ...ascii("mp42")))).toBeNull();
  });

  it("returns null for empty, short or unknown data", () => {
    expect(sniffAlbumPhoto(new Uint8Array())).toBeNull();
    expect(sniffAlbumPhoto(bytes(0xff, 0xd8))).toBeNull();
    expect(sniffAlbumPhoto(bytes(...ascii("GIF89a"), 0, 0))).toBeNull();
  });
});

describe("processAlbumPhoto", () => {
  it("rejects empty, oversized and unsupported files with a clear error", async () => {
    await expect(processAlbumPhoto(new Uint8Array())).rejects.toThrow("empty");
    await expect(processAlbumPhoto(new Uint8Array(MAX_ALBUM_PHOTO_BYTES + 1))).rejects.toThrow("too big");
    await expect(processAlbumPhoto(bytes(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12))).rejects.toBeInstanceOf(AlbumPhotoError);
  });

  it("reports an unreadable photo that has a valid header", async () => {
    await expect(processAlbumPhoto(bytes(0xff, 0xd8, 0xff, 0, 0, 0, 0, 0))).rejects.toThrow("couldn't be read");
  });

  it("shrinks big photos to the album side and re-encodes as JPEG", async () => {
    const png = await sharp({ create: { width: 3000, height: 1500, channels: 3, background: "#336699" } }).png().toBuffer();
    const out = await processAlbumPhoto(new Uint8Array(png));
    expect(out.width).toBe(ALBUM_PHOTO_SIDE);
    expect(out.height).toBe(ALBUM_PHOTO_SIDE / 2);
    expect(sniffAlbumPhoto(out.data)).toBe("image/jpeg");
  });

  it("does not enlarge small photos", async () => {
    const png = await sharp({ create: { width: 40, height: 30, channels: 4, background: "#ff000080" } }).png().toBuffer();
    const out = await processAlbumPhoto(new Uint8Array(png));
    expect([out.width, out.height]).toEqual([40, 30]);
  });
});
