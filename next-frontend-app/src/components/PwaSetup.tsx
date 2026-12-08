"use client";

import { useEffect } from "react";

// Service Worker を登録する(ホーム画面に追加できるようにするため)
export function PwaSetup() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // 登録できない環境(古いブラウザなど)では何もしない
      });
    }
  }, []);

  return null;
}
