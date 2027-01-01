import { calm } from "@utils/helpers/calm";
import { useEffect, useRef, useState } from "react";
import { GLIDE } from "./consts";

// Numbers move to their new value in 0.5 s, slowing at the end, starting
// from what is on screen, so a change in the middle never jumps. `grow`
// starts the first showing from zero.
export const useGlide = (target: number[], grow = false) => {
  const [shown, setShown] = useState(() =>
    grow && !calm() ? target.map(() => 0) : target,
  );
  const now = useRef(shown);
  now.current = shown;
  const key = target.join(" ");

  useEffect(() => {
    const to = key.split(" ").map(Number);
    const from = now.current;
    if (from.length !== to.length || calm()) return setShown(to);
    if (from.every((value, i) => value === to[i])) return;
    const start = performance.now();
    let frame = 0;
    const step = () => {
      const t = Math.min(1, (performance.now() - start) / GLIDE);
      const ease = 1 - (1 - t) ** 2.5;
      setShown(to.map((value, i) => from[i] + (value - from[i]) * ease));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [key]);

  return shown;
};
