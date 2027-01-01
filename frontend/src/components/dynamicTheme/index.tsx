"use client";

import { usePlace } from "@hooks/place/usePlace";
import { useNow } from "@hooks/time/useNow";
import { getSunTimes } from "@utils/helpers/sunTimes";
import { useTheme } from "next-themes";
import { useEffect } from "react";

// The "dynamic" theme: light by day, dark from sunset to sunrise. next-themes
// drops the extra `dark` class when another theme is picked. shortcut: the
// first paint at night is light for a moment; move the check into next-themes'
// inline script if that shows.
export const DynamicTheme = () => {
  const { theme } = useTheme();
  const now = useNow();
  const { coords } = usePlace();
  const [rise, set] = getSunTimes(now, coords);
  const minute = now.getHours() * 60 + now.getMinutes();
  const night = minute < rise || minute >= set;

  useEffect(() => {
    if (theme !== "dynamic") return;
    // After next-themes, whose effect runs later and resets the classes.
    const frame = requestAnimationFrame(() => {
      const root = document.documentElement;
      root.classList.toggle("dark", night);
      root.style.colorScheme = night ? "dark" : "light";
    });
    return () => cancelAnimationFrame(frame);
  }, [theme, night]);

  return null;
};
