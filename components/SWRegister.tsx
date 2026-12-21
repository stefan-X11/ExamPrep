"use client";

import { useEffect } from "react";

/** Registers the offline service worker (production only, so it never gets in the way while developing). */
export default function SWRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* Offline mode is a bonus; the app still works online without it. */
    });
  }, []);
  return null;
}
