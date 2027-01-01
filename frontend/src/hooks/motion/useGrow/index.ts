import { useState } from "react";
import { GROW_WINDOW } from "./consts";

// Only what is shown right after the app opens grows from zero; coming back
// from a preview or another tab it stands still.
let bornAt: number | undefined;

export const useGrow = () =>
  useState(() => {
    bornAt ??= Date.now();
    return Date.now() - bornAt < GROW_WINDOW;
  })[0];
