"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// 一定時間ごとに画面のデータを読み込み直す(新しいお知らせを表示するため)
export function AutoRefresh({ intervalMs = 60_000 }: { intervalMs?: number }) {
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, intervalMs);
    return () => clearInterval(timer);
  }, [router, intervalMs]);

  return null;
}
