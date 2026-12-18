"use client";

import { useEffect, useState } from "react";
import { LoadingScreen } from "./LoadingScreen";

const MIN_DISPLAY_MS = 450;
const FADE_DURATION_MS = 350;

export function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    const startFadeOut = () => {
      fadeTimer = setTimeout(() => {
        setFading(true);
        hideTimer = setTimeout(() => {
          setVisible(false);
        }, FADE_DURATION_MS);
      }, MIN_DISPLAY_MS);
    };

    if (document.readyState === "complete") {
      startFadeOut();
    } else {
      window.addEventListener("load", startFadeOut, { once: true });
    }

    return () => {
      window.removeEventListener("load", startFadeOut);
      if (fadeTimer) clearTimeout(fadeTimer);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <LoadingScreen
      fullscreen
      label="Menyiapkan Syahdan Store..."
      className={`transition-opacity duration-300 ease-out ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    />
  );
}
