import type { MetadataRoute } from "next";

// ホーム画面に追加したときの、アプリとしての設定(PWA)
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "家族のスケジュール",
    short_name: "家族カレンダー",
    description: "家族の予定をまとめて管理するアプリ",
    start_url: "/",
    display: "standalone", // ブラウザのバーを出さず、アプリのように表示する
    background_color: "#f0f9ff",
    theme_color: "#0284c7",
    lang: "ja",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
