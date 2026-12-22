import Link from "next/link";

// 画面右上のベル。未読があれば赤い数字を出す
export function NotificationBell({ count }: { count: number }) {
  return (
    <Link
      href="/notifications"
      aria-label={`お知らせ(未読${count}件)`}
      className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-lg transition-colors hover:bg-indigo-50 hover:border-indigo-200"
    >
      🔔
      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-xs font-bold text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
