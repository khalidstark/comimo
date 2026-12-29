import { beforeEach, describe, expect, it, vi } from "vitest";
import { ModelInputError } from "../index";

const metaJson = vi.fn();

vi.mock("./client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./client")>()),
  metaJson: (...args: unknown[]) => metaJson(...args),
}));

import { transcribe } from "./transcribe";

/** A WAV file of silence: mono, 16-bit PCM. */
function wav(seconds: number, sampleRate = 16_000, { channels = 1, bits = 16 } = {}): Uint8Array {
  const dataBytes = Math.round(seconds * sampleRate) * 2;
  const out = new Uint8Array(44 + dataBytes);
  const view = new DataView(out.buffer);
  const text = (offset: number, value: string) => [...value].forEach((char, i) => (out[offset + i] = char.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + dataBytes, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, bits, true);
  text(36, "data");
  view.setUint32(40, dataBytes, true);
  return out;
}

beforeEach(() => metaJson.mockReset());

const audio = (data: Uint8Array, languageHint: "auto" | "ar" | "en", keywords?: string[]) => ({ data, mimeType: "audio/wav", languageHint, keywords });

describe("transcribe", () => {
  it("refuses audio that isn't 16 or 24 kHz mono 16-bit WAV before calling Meta", async () => {
    const bad = [new Uint8Array(10), wav(1, 44_100), wav(1, 16_000, { channels: 2 }), wav(1, 16_000, { bits: 8 })];
    for (const data of bad) {
      await expect(transcribe(audio(data, "auto"))).rejects.toBeInstanceOf(ModelInputError);
    }
    expect(metaJson).not.toHaveBeenCalled();
  });

  it("refuses notes that are too short or too long", async () => {
    await expect(transcribe(audio(wav(0.1), "en"))).rejects.toMatchObject({ code: "audio" });
    await expect(transcribe(audio(wav(601, 16_000), "en"))).rejects.toMatchObject({ code: "audio" });
    expect(metaJson).not.toHaveBeenCalled();
  });

  it("accepts a 24 kHz note and cleans up the transcript", async () => {
    metaJson.mockResolvedValue({ transcript: "  حلو.。  كان يوم   حلو  " });
    const result = await transcribe(audio(wav(2, 24_000), "ar"));
    expect(result.text).toBe("حلو. كان يوم حلو");
    expect(metaJson).toHaveBeenCalledTimes(1);
  });

  it("sends the language bias for the hint and the keywords it was given", async () => {
    metaJson.mockResolvedValue({ transcript: "hello" });
    await transcribe(audio(wav(1), "en", ["Karim"]));
    const form = metaJson.mock.calls[0][1].form as FormData;
    const request = JSON.parse(await (form.get("request") as Blob).text());
    expect(request.languageBias).toEqual(["English", "Arabic"]);
    expect(request.keywords).toEqual(["Karim"]);
  });

  it("fails when the answer has no transcript", async () => {
    metaJson.mockResolvedValue({});
    await expect(transcribe(audio(wav(1), "auto"))).rejects.toMatchObject({ name: "MetaApiError" });
  });

  it("asks for a new recording when no words were heard", async () => {
    metaJson.mockResolvedValue({ transcript: "  \n " });
    await expect(transcribe(audio(wav(1), "auto"))).rejects.toMatchObject({ code: "audio" });
  });
});
