import Link from "next/link";
import { getNotifications, getPushPublicKey } from "@/lib/api";
import { AppBadge } from "@/components/AppBadge";
import { PushToggle } from "@/components/PushToggle";
import { openNotification, readAllNotifications } from "../actions";

// 「〇分前」「〇時間前」のような表示
function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000 / 60);
  if (diff < 1) return "たった今";
  if (diff < 60) return `${diff}分前`;
  if (diff < 60 * 24) return `${Math.floor(diff / 60)}時間前`;
  return `${Math.floor(diff / 60 / 24)}日前`;
}

// お知らせ一覧ページ
export default async function NotificationsPage() {
  const [{ unread_count, items }, publicKey] = await Promise.all([
    getNotifications(),
    getPushPublicKey(),
  ]);

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-6">
      <AppBadge count={unread_count} />
      <Link href="/" className="text-sm text-indigo-600 hover:underline">
        ‹ カレンダーに戻る
      </Link>

      <div className="mb-4 mt-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-800">🔔 お知らせ</h1>
        {unread_count > 0 && (
          <form action={readAllNotifications}>
            <button
              type="submit"
              className="text-sm text-indigo-600 hover:underline"
            >
              すべて既読にする
            </button>
          </form>
        )}
      </div>

      <div className="mb-6">
        <PushToggle publicKey={publicKey} />
      </div>

      {items.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
          お知らせはまだありません
          <br />
          予定に「🔔 リマインド」を設定すると、ここに届きます
        </p>
      ) : (
        <ul className="space-y-2">
          {items.map((n) => (
            <li key={n.id}>
              <form action={openNotification}>
                <input type="hidden" name="id" value={n.id} />
                <input type="hidden" name="event_id" value={n.data.event_id} />
                <button
                  type="submit"
                  className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left shadow-sm transition hover:brightness-95 ${
                    n.read_at
                      ? "border-slate-200 bg-white"
                      : "border-indigo-200 bg-indigo-50"
                  }`}
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read_at ? "bg-transparent" : "bg-rose-500"}`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-slate-800">
                      {n.data.message}
                    </span>
                    {!!n.data.remaining_items?.length && (
                      <span className="mt-0.5 block truncate text-sm text-amber-600">
                        🎒 {n.data.remaining_items.join("、")} が未準備
                      </span>
                    )}
                    {n.data.memo && (
                      <span className="mt-0.5 block truncate text-sm text-slate-500">
                        📝 {n.data.memo}
                      </span>
                    )}
                    <span className="mt-1 block text-xs text-slate-400">
                      {timeAgo(n.created_at)}
                    </span>
                  </span>
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
