import { describe, expect, it } from "vitest";
import { audioKey, normalise } from "./audiokey";

describe("audiokey", () => {
  it("normalises whitespace", () => {
    expect(normalise("  der   Tisch \n")).toBe("der Tisch");
    expect(normalise(null)).toBe("");
  });
  it("is stable (sha1 prefix)", async () => {
    expect(await audioKey("hello")).toBe("aaf4c61ddcc5");
    expect(await audioKey("Guten Tag!")).toMatch(/^[0-9a-f]{12}$/);
  });
  it("ignores spacing differences", async () => {
    expect(await audioKey("  der  Tisch")).toBe(await audioKey("der Tisch"));
  });
  it("differs for different text", async () => {
    expect(await audioKey("der Tisch")).not.toBe(await audioKey("die Tisch"));
  });
});
