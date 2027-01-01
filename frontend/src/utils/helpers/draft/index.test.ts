import { beforeEach, describe, expect, it } from "vitest";
import { clearDraft, readDraft, saveDraft } from ".";
import { DRAFT_KEY } from "./consts";

describe("draft", () => {
  beforeEach(() => localStorage.clear());

  it("reads back what was saved, with defaults for what is missing", () => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ category: "sport" }));
    expect(readDraft()).toMatchObject({
      category: "sport",
      name: "",
      dayPicked: false,
      noteOpen: false,
    });
    const draft = readDraft();
    if (draft) saveDraft({ ...draft, name: "Run" });
    expect(readDraft()?.name).toBe("Run");
    clearDraft();
    expect(readDraft()).toBeUndefined();
  });

  it("ignores a broken or empty draft", () => {
    localStorage.setItem(DRAFT_KEY, "{");
    expect(readDraft()).toBeUndefined();
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ name: "Run" }));
    expect(readDraft()).toBeUndefined();
  });
});
