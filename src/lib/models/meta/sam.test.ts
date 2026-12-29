import { describe, expect, it } from "vitest";
import type { CharacterReference } from "../index";
import { isAnimal, outputText } from "./sam";

const ref = (look: string, role?: CharacterReference["role"]): CharacterReference => ({
  characterId: "c1",
  name: "Mishmish",
  look,
  image: null,
  ...(role ? { role } : {}),
});

describe("outputText", () => {
  it("prefers the output_text field when the answer has one", () => {
    expect(outputText({ output_text: "boxes", output: [{ content: [{ text: "other" }] }] })).toBe("boxes");
  });

  it("joins the text parts of every output item", () => {
    const body = { output: [{ content: [{ type: "output_text", text: "a" }, { type: "refusal" }] }, { type: "message" }, { content: [{ text: "b" }] }] };
    expect(outputText(body)).toBe("ab");
  });

  it("is empty when there is no output at all", () => {
    expect(outputText({})).toBe("");
  });
});

describe("isAnimal", () => {
  it("trusts an explicit role over the description", () => {
    expect(isAnimal(ref("An orange cat", "friend"))).toBe(false);
    expect(isAnimal(ref("A tall man", "pet"))).toBe(true);
  });

  it("reads an animal from the first words of the look when there is no role", () => {
    expect(isAnimal(ref("A small orange cat with green eyes"))).toBe(true);
    expect(isAnimal(ref("Fluffy white puppy"))).toBe(true);
  });

  it("does not take a person holding a pet for an animal", () => {
    expect(isAnimal(ref("A girl in a red coat, holding her cat"))).toBe(false);
    expect(isAnimal(ref("A tall man with a beard"))).toBe(false);
  });
});
