import { describe, expect, it } from "vitest";
import { wireToBlob } from "./wireImage";

describe("wireToBlob", () => {
  it("decodes base64 into a Blob with the given type and bytes", async () => {
    const blob = wireToBlob({ mimeType: "image/png", base64: btoa("\x89PNG\x00\xff") });
    expect(blob.type).toBe("image/png");
    expect(new Uint8Array(await blob.arrayBuffer())).toEqual(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x00, 0xff]));
  });

  it("gives an empty Blob for empty base64", () => {
    expect(wireToBlob({ mimeType: "image/jpeg", base64: "" }).size).toBe(0);
  });
});
