import Link from "next/link";
import {
  getEvents,
  getMe,
  getMembers,
  getNotifications,
  type Event,
} from "@/lib/api";
import {
  buildMonthGrid,
  formatDateLabel,
  formatTime,
  normalizeMonth,
  shiftMonth,
  toDateKey,
} from "@/lib/date";
import { MemberBadge } from "@/components/MemberBadge";
import { MemberCheckboxes } from "@/components/MemberCheckboxes";
import { ChecklistInput } from "@/components/ChecklistInput";
import { ConfirmButton } from "@/components/ConfirmButton";
import { NotificationBell } from "@/components/NotificationBell";
import { AppBadge } from "@/components/AppBadge";
import { AutoRefresh } from "@/components/AutoRefresh";
import { ReminderSelect, reminderLabel } from "@/components/ReminderSelect";
import { createEvent, deleteEvent, toggleChecklistItem } from "./actions";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];
const NO_MEMBER_COLOR = "#94a3b8"; // 誰の予定か未設定のときの色(グレー)

function eventColor(event: Event) {
  return event.members[0]?.color ?? NO_MEMBER_COLOR;
}

// カレンダーのマスに表示する予定チップ(クリックで詳細ポップアップへ)
function EventChip({ event }: { event: Event }) {
  const color = eventColor(event);
  return (
    <Link
      href={`/?month=${event.starts_at.slice(0, 7)}&event=${event.id}`}
      scroll={false}
      className="pointer-events-auto flex items-center gap-1 truncate rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-tight hover:brightness-95 sm:text-xs"
      style={{ backgroundColor: `${color}2a`, borderLeft: `3px solid ${color}` }}
      title={`${formatTime(event.starts_at)} ${event.title}`}
    >
      {/* 複数人の予定は、2人目以降の色を点で表示 */}
      {event.members.slice(1).map((m) => (
        <span
          key={m.id}
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: m.color }}
        />
      ))}
      <span className="truncate text-slate-700">{event.title}</span>
    </Link>
  );
}

// 予定の詳細ポップアップ
function EventDetailPopup({ event, month }: { event: Event; month: string }) {
  const color = eventColor(event);
  const date = toDateKey(event.starts_at);
  const done = event.checklist_items.filter((i) => i.is_done).length;
  const total = event.checklist_items.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
    >
      <Link
        href={`/?month=${month}`}
        scroll={false}
        aria-label="閉じる"
        className="absolute inset-0 bg-slate-900/40"
      />
      <section
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl"
        style={{ borderTop: `4px solid ${color}` }}
      >
        {/* ヘッダー */}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-indigo-600">{formatDateLabel(date)}</p>
            <h2 className="mt-0.5 text-xl font-bold leading-tight text-slate-800">
              {event.title}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {formatTime(event.starts_at)}
              {event.ends_at && ` 〜 ${formatTime(event.ends_at)}`}
            </p>
          </div>
          <Link
            href={`/?month=${month}`}
            scroll={false}
            aria-label="閉じる"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
          >
            ✕
          </Link>
        </div>

        {/* メンバー */}
        {event.members.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {event.members.map((m) => (
              <MemberBadge key={m.id} member={m} />
            ))}
          </div>
        )}

        {/* 持ち物 */}
        {total > 0 && (
          <div className="mb-4 rounded-xl border border-slate-100 bg-slate-50 p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-600">🎒 持ち物</p>
              <span
                className={`text-xs font-medium ${done === total ? "text-emerald-600" : "text-amber-600"}`}
              >
                {done === total ? "準備OK ✓" : `${done} / ${total}`}
              </span>
            </div>
            <ul className="space-y-1">
              {event.checklist_items.map((item) => (
                <li key={item.id}>
                  <form action={toggleChecklistItem}>
                    <input type="hidden" name="event_id" value={event.id} />
                    <input type="hidden" name="id" value={item.id} />
                    <input
                      type="hidden"
                      name="is_done"
                      value={item.is_done ? "0" : "1"}
                    />
                    <button
                      type="submit"
                      className="flex w-full items-center gap-2 rounded px-0.5 py-1 text-sm hover:bg-white"
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[9px] font-bold ${
                          item.is_done
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {item.is_done && "✓"}
                      </span>
                      <span
                        className={
                          item.is_done
                            ? "text-slate-400 line-through"
                            : "text-slate-700"
                        }
                      >
                        {item.name}
                      </span>
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* メモ */}
        {event.memo && (
          <div className="mb-4 rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p className="mb-1 text-xs font-semibold text-slate-600">📝 メモ</p>
            <p className="whitespace-pre-wrap text-sm text-slate-700">{event.memo}</p>
          </div>
        )}

        {/* リマインド */}
        {event.reminder !== "none" && (
          <p className="mb-4 text-xs text-slate-500">
            🔔 {reminderLabel(event.reminder)}に通知
          </p>
        )}

        {/* 編集ボタン */}
        <Link
          href={`/events/${event.id}`}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 py-3 font-semibold text-white transition-all hover:from-indigo-600 hover:to-violet-600"
        >
          ✏️ 編集する
        </Link>
      </section>
    </div>
  );
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function Home({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const month = normalizeMonth(
    typeof params.month === "string" ? params.month : undefined,
  );
  const today = toDateKey(new Date());
  const selected =
    typeof params.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : null;
  const error = typeof params.error === "string" ? params.error : null;

  const { cells, from, to } = buildMonthGrid(month);
  const [events, members, me, notifications] = await Promise.all([
    getEvents(from, to),
    getMembers(),
    getMe(),
    getNotifications(),
  ]);

  // 日付ごとに予定をまとめる
  const byDate = new Map<string, Event[]>();
  for (const event of events) {
    const key = toDateKey(event.starts_at);
    byDate.set(key, [...(byDate.get(key) ?? []), event]);
  }

  const [year, monthNum] = month.split("-").map(Number);
  const selectedEvents = selected ? (byDate.get(selected) ?? []) : [];

  const selectedEventId =
    typeof params.event === "string" ? params.event : null;
  const selectedEvent = selectedEventId
    ? (events.find((e) => String(e.id) === selectedEventId) ?? null)
    : null;

  return (
    <main className="mx-auto w-full max-w-5xl px-3 py-6 sm:px-6 pb-10">
      <AppBadge count={notifications.unread_count} />
      {/* ポップアップを開いていないときだけ、1分ごとに新しいお知らせを確認 */}
      {!selected && !selectedEventId && <AutoRefresh />}
      {/* ヘッダー */}
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-slate-800 sm:text-2xl">
          👨‍👩‍👧‍👦 {me.family.name}のスケジュール
        </h1>
        <nav className="flex items-center gap-1.5">
          <Link
            href={`/?month=${shiftMonth(month, -1)}`}
            className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm transition-colors hover:border-indigo-200 hover:bg-indigo-50"
          >
            ‹ 前の月
          </Link>
          <span className="min-w-28 text-center text-lg font-semibold text-slate-800">
            {year}年{monthNum}月
          </span>
          <Link
            href={`/?month=${shiftMonth(month, 1)}`}
            className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm transition-colors hover:border-indigo-200 hover:bg-indigo-50"
          >
            次の月 ›
          </Link>
          <Link
            href="/"
            className="rounded-full bg-indigo-600 px-4 py-1.5 text-sm text-white transition-colors hover:bg-indigo-700"
          >
            今日
          </Link>
          <NotificationBell count={notifications.unread_count} />
        </nav>
      </header>

      {/* 色の凡例と、家族の管理へのリンク */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {members.map((m) => (
          <MemberBadge key={m.id} member={m} />
        ))}
        <Link
          href="/members"
          className="ml-auto text-sm text-indigo-600 hover:underline"
        >
          ⚙️ 家族の管理
        </Link>
      </div>

      {/* カレンダー */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-semibold">
          {WEEKDAYS.map((w, i) => (
            <div
              key={w}
              className={`py-2.5 ${i === 0 ? "text-rose-500" : i === 6 ? "text-indigo-500" : "text-slate-500"}`}
            >
              {w}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {cells.map((key, i) => {
            if (!key) {
              return (
                <div
                  key={`empty-${i}`}
                  className="min-h-20 border-b border-r border-slate-100 bg-slate-50/80 sm:min-h-28"
                />
              );
            }
            const dayEvents = byDate.get(key) ?? [];
            const day = Number(key.slice(8));
            const weekday = i % 7;
            const isToday = key === today;
            const isSelected = key === selected;
            return (
              <div
                key={key}
                className={`relative min-h-20 border-b border-r border-slate-100 p-1 sm:min-h-28 sm:p-1.5 transition-colors ${isSelected ? "bg-indigo-50 ring-2 ring-inset ring-indigo-300" : ""}`}
              >
                {/* マス全体: クリックでその日を選ぶ */}
                <Link
                  href={`/?month=${month}&date=${key}`}
                  scroll={false}
                  aria-label={`${formatDateLabel(key)}を選ぶ`}
                  className="absolute inset-0 transition hover:bg-white/70"
                />
                <div
                  className={`pointer-events-none relative mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                    isToday
                      ? "bg-indigo-600 text-white shadow-sm"
                      : weekday === 0
                        ? "text-rose-500"
                        : weekday === 6
                          ? "text-indigo-500"
                          : "text-slate-700"
                  }`}
                >
                  {day}
                </div>
                {/* 予定チップ: クリックでその予定の詳細へ */}
                <div className="pointer-events-none relative space-y-0.5">
                  {dayEvents.slice(0, 3).map((event) => (
                    <EventChip key={event.id} event={event} />
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="px-1 text-[10px] text-slate-500">
                      ほか{dayEvents.length - 3}件
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>


      {/* 選んだ日のポップアップ(その日の予定と、追加フォーム) */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
        >
          {/* 背景の暗い部分: クリックで閉じる */}
          <Link
            href={`/?month=${month}`}
            scroll={false}
            aria-label="閉じる"
            className="absolute inset-0 bg-slate-900/40"
          />
          <section className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                📅 {formatDateLabel(selected)}
              </h2>
              <Link
                href={`/?month=${month}`}
                scroll={false}
                aria-label="閉じる"
                className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
              >
                ✕
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="mb-3 font-semibold text-slate-700">
              この日の予定
            </h3>
            {selectedEvents.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 shadow-sm">
                予定はありません
              </p>
            ) : (
              <ul className="space-y-3">
                {selectedEvents.map((event) => (
                  <li
                    key={event.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                    style={{ borderLeft: `4px solid ${eventColor(event)}` }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        href={`/?month=${month}&event=${event.id}`}
                        scroll={false}
                        className="min-w-0 flex-1 hover:opacity-80"
                      >
                        <p className="text-sm font-semibold text-indigo-600">
                          {formatTime(event.starts_at)}
                          {event.ends_at && ` 〜 ${formatTime(event.ends_at)}`}
                        </p>
                        <p className="font-medium text-slate-800">
                          {event.title}
                        </p>
                        {event.memo && (
                          <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                            📝 {event.memo}
                          </p>
                        )}
                        {event.checklist_items.length > 0 && (
                          <div className="mt-2 rounded-lg bg-slate-50 px-2.5 py-2">
                            <ul className="space-y-1">
                              {event.checklist_items.map((item) => (
                                <li key={item.id}>
                                  <form action={toggleChecklistItem}>
                                    <input type="hidden" name="event_id" value={event.id} />
                                    <input type="hidden" name="id" value={item.id} />
                                    <input type="hidden" name="is_done" value={item.is_done ? "0" : "1"} />
                                    <button
                                      type="submit"
                                      className="flex w-full items-center gap-2 rounded px-0.5 py-0.5 text-xs hover:bg-slate-100"
                                    >
                                      <span
                                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[9px] font-bold ${
                                          item.is_done
                                            ? "border-emerald-500 bg-emerald-500 text-white"
                                            : "border-slate-300 bg-white"
                                        }`}
                                      >
                                        {item.is_done && "✓"}
                                      </span>
                                      <span className={item.is_done ? "text-slate-400 line-through" : "text-slate-700"}>
                                        {item.name}
                                      </span>
                                    </button>
                                  </form>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {event.reminder !== "none" && (
                          <p className="mt-1 text-xs text-slate-500">
                            🔔 {reminderLabel(event.reminder)}に通知
                          </p>
                        )}
                        <div className="mt-2 flex flex-wrap gap-1">
                          {event.members.length === 0 ? (
                            <span className="text-xs text-slate-400">
                              メンバー未設定
                            </span>
                          ) : (
                            event.members.map((m) => (
                              <MemberBadge key={m.id} member={m} />
                            ))
                          )}
                        </div>
                      </Link>
                      <form action={deleteEvent} className="shrink-0">
                        <input type="hidden" name="id" value={event.id} />
                        <input type="hidden" name="date" value={selected} />
                        <ConfirmButton
                          message={`「${event.title}」を削除しますか？`}
                          className="rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          削除
                        </ConfirmButton>
                      </form>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h3 className="mb-3 font-semibold text-slate-700">
              予定を追加
            </h3>
            <form
              action={createEvent}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <input type="hidden" name="date" value={selected} />

              {error && (
                <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-600">
                  {error}
                </p>
              )}

              <label className="block">
                <span className="text-sm font-medium text-slate-700">
                  予定名 <span className="text-rose-500">*</span>
                </span>
                <input
                  name="title"
                  required
                  placeholder="例：保育園の遠足"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">
                    開始
                  </span>
                  <input
                    type="time"
                    name="start_time"
                    defaultValue="09:00"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">
                    終了
                  </span>
                  <input
                    type="time"
                    name="end_time"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                  />
                </label>
              </div>

              <fieldset>
                <legend className="text-sm font-medium text-slate-700">
                  誰の予定？
                </legend>
                <MemberCheckboxes members={members} />
              </fieldset>

              <ReminderSelect />

              <ChecklistInput />

              <label className="block">
                <span className="text-sm font-medium text-slate-700">メモ</span>
                <textarea
                  name="memo"
                  rows={2}
                  placeholder="例：お弁当・水筒"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                />
              </label>

              <button
                type="submit"
                className="w-full rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 py-2.5 font-semibold text-white transition-all hover:from-indigo-600 hover:to-violet-600"
              >
                追加する
              </button>
            </form>
          </div>
            </div>
          </section>
        </div>
      )}
      {/* 予定の詳細ポップアップ */}
      {selectedEvent && (
        <EventDetailPopup event={selectedEvent} month={month} />
      )}
    </main>
  );
}
