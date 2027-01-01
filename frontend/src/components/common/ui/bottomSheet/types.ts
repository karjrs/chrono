import type { Children } from "@utils/types";

export type BottomSheetProps = Children & {
  open: boolean;
  // Asked on a pull, a tap on the backdrop or the handle, Escape. The caller decides what closing means.
  onClose: () => void;
  heading?: string;
  sub?: string;
  // The screen-reader name when there is no heading.
  label?: string;
  alert?: boolean;
  tone?: "bg" | "card";
  // "head": pulled by the handle and title, the content scrolls; "all": anywhere.
  grab?: "head" | "all";
  // Which content is inside (the form, the calendar): each keeps its scroll.
  page?: string;
};

export type BottomSheetFooterProps = Children;

export type SheetPull = {
  x: number;
  y: number;
  t: number;
  dy: number;
  on: boolean;
};

// Not in TypeScript's DOM types yet.
export type SheetCloseWatcher = {
  onclose: (() => void) | null;
  destroy: () => void;
};
