import { describe, expect, it } from "vitest";
import { readBackup } from ".";

const backup = {
  version: 1,
  createdAt: "2026-12-28T10:00:00.000Z",
  entries: [],
  saved: [],
  settings: {},
};

describe("readBackup", () => {
  it("reads an Aurela backup", () => {
    expect(readBackup(JSON.stringify(backup))).toEqual(backup);
  });

  it("refuses other files", () => {
    expect(readBackup("not json")).toBeNull();
    expect(readBackup("null")).toBeNull();
    expect(readBackup(JSON.stringify({ ...backup, version: 2 }))).toBeNull();
    expect(readBackup(JSON.stringify({ ...backup, entries: {} }))).toBeNull();
    expect(
      readBackup(JSON.stringify({ ...backup, createdAt: "x" })),
    ).toBeNull();
    expect(
      readBackup(JSON.stringify({ ...backup, settings: null })),
    ).toBeNull();
  });
});
