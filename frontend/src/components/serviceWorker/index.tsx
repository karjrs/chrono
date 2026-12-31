"use client";

import { useEffect } from "react";

// Registers public/sw.js, which lets the installed app open without a network.
// Production only: in dev it would serve stale code over hot reload.
export const ServiceWorker = () => {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js");
    }
  }, []);

  return null;
};
