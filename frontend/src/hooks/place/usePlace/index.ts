import { toLocalDate } from "@utils/helpers/localDate";
import { CITIES, WARSAW } from "@utils/helpers/sunTimes/consts";
import { useEffect, useRef, useState } from "react";
import { DEFAULT_PLACE, PLACE_KEY } from "./consts";
import type { Place } from "./types";

const load = (): Place => {
  try {
    return JSON.parse(localStorage.getItem(PLACE_KEY) ?? "") as Place;
  } catch {
    return DEFAULT_PLACE;
  }
};

// Rounded to 0.1° (about 10 km): enough for the sun, and not an address.
const round = (value: number) => Math.round(value * 10) / 10;

const locate = () =>
  new Promise<{ lat: number; lon: number }>((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("no geolocation"));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({ lat: round(coords.latitude), lon: round(coords.longitude) }),
      reject,
    );
  });

export const usePlace = () => {
  const [place, setPlace] = useState(load);
  const save = (next: Place) => {
    localStorage.setItem(PLACE_KEY, JSON.stringify(next));
    setPlace(next);
    window.dispatchEvent(new Event(PLACE_KEY));
  };
  // Another user of the hook (the dynamic theme) follows a change made here.
  useEffect(() => {
    const reload = () => setPlace(load());
    window.addEventListener(PLACE_KEY, reload);
    return () => window.removeEventListener(PLACE_KEY, reload);
  }, []);

  // One try a day, also when it fails: the screen re-renders every minute.
  const tried = useRef<string>(undefined);
  useEffect(() => {
    const today = toLocalDate(new Date());
    if (place.mode !== "device" || place.day === today) return;
    if (tried.current === today) return;
    tried.current = today;
    locate()
      .then((at) => save({ ...place, ...at, day: today }))
      .catch(() => {});
  });

  const coords =
    place.mode === "device"
      ? { lat: place.lat, lon: place.lon }
      : (CITIES.find((c) => c.name === place.city) ?? WARSAW);

  return {
    place,
    coords,
    setCity: (city: string) => save({ mode: "city", city }),
    setDevice: async (on: boolean) => {
      if (!on) {
        save({ mode: "city", city: place.city });
        return true;
      }
      try {
        const at = await locate();
        save({
          mode: "device",
          city: place.city,
          ...at,
          day: toLocalDate(new Date()),
        });
        return true;
      } catch {
        return false;
      }
    },
  };
};
