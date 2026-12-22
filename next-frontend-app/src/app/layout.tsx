import type { Metadata, Viewport } from "next";
import { PwaSetup } from "@/components/PwaSetup";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "家族のスケジュール",
  description: "家族の予定をまとめて管理するアプリ",
  // iPhoneでホーム画面に追加したときの設定
  appleWebApp: {
    capable: true,
    title: "家族カレンダー",
    statusBarStyle: "default",
  },
  icons: {
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#4f46e5",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50">
        <PwaSetup />
        {children}
      </body>
    </html>
  );
}
