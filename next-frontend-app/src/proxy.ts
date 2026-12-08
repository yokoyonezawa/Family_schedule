// ページを開く前に動くチェック:ログインしていなければログイン画面へ移動する

import { NextResponse, type NextRequest } from "next/server";
import { TOKEN_COOKIE } from "./lib/constants";

const PUBLIC_PATHS = ["/login", "/register"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  if (!request.cookies.has(TOKEN_COOKIE)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // 画像やCSSなどのファイルはチェックしない
  // (PWA用の manifest・sw.js・アイコンはログイン前にも必要なので除外)
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|icon-192.png|icon-512.png|apple-touch-icon.png).*)",
  ],
};
