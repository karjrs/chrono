import { defaultValues } from "@forms/entries/consts";
import { DRAFT_KEY } from "./consts";
import type { EntryDraft } from "./types";

// One unfinished new entry on this phone, over a closed sheet or app.
export const readDraft = (): EntryDraft | undefined => {
  try {
    const stored = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null");
    if (typeof stored?.category !== "string" || !stored.category) return;
    return {
      ...defaultValues,
      noteOpen: false,
      dayPicked: false,
      ...stored,
    };
  } catch {
    return;
  }
};

export const saveDraft = (draft: EntryDraft) =>
  localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));

export const clearDraft = () => localStorage.removeItem(DRAFT_KEY);
