import { describe, expect, it } from "vitest";
import { toCsv } from ".";

describe("toCsv", () => {
  it("starts with a BOM and quotes every field", () => {
    expect(
      toCsv([
        ["date", "minutes"],
        ["2026-12-31", 90],
      ]),
    ).toBe('\uFEFF"date";"minutes"\r\n"2026-12-31";"90"\r\n');
  });

  it("keeps commas, quotes and new lines inside a field", () => {
    expect(toCsv([['Kurs "SQL", część 2\nnotatka']])).toBe(
      '\uFEFF"Kurs ""SQL"", część 2\nnotatka"\r\n',
    );
  });
});
