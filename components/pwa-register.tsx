"use client";

import { useEffect } from "react";

// Registers the tiny service worker so the app can be installed.
export function PwaRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Not critical: the website still works without it.
      });
    }
  }, []);
  return null;
}
