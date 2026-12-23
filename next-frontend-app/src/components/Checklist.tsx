import type { ChecklistItem } from "@/lib/api";
import {
  addChecklistItem,
  addChecklistPreset,
  deleteChecklistItem,
  toggleChecklistItem,
} from "@/app/actions";
import { PRESETS } from "@/lib/presets";

// よく使う持ち物(ワンタップで追加できる候補)
const SUGGESTIONS = [
  "水筒",
  "お弁当",
  "タオル",
  "着替え",
  "おむつ",
  "母子手帳",
  "保険証",
  "上履き",
  "帽子",
  "レジャーシート",
];

// 予定の詳細ページに出す持ち物リスト
export function Checklist({
  eventId,
  items,
}: {
  eventId: number;
  items: ChecklistItem[];
}) {
  const done = items.filter((i) => i.is_done).length;
  const names = new Set(items.map((i) => i.name));
  const suggestions = SUGGESTIONS.filter((s) => !names.has(s));
  const allDone = items.length > 0 && done === items.length;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold text-slate-800">🎒 持ち物</h2>
        {items.length > 0 && (
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              allDone ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
            }`}
          >
            {allDone ? "準備OK 🎉" : `${done} / ${items.length} 準備済み`}
          </span>
        )}
      </div>

      {/* 進み具合のバー */}
      {items.length > 0 && (
        <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${(done / items.length) * 100}%` }}
          />
        </div>
      )}

      {items.length === 0 ? (
        <p className="mb-4 text-sm text-slate-500">持ち物はまだありません</p>
      ) : (
        <ul className="mb-4 divide-y divide-slate-100">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-2 py-1.5">
              {/* チェックの切り替え */}
              <form action={toggleChecklistItem} className="flex-1">
                <input type="hidden" name="event_id" value={eventId} />
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="is_done" value={item.is_done ? "0" : "1"} />
                <button
                  type="submit"
                  className="flex w-full items-center gap-3 rounded-lg px-1 py-1 text-left hover:bg-slate-50"
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 text-sm font-bold ${
                      item.is_done
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {item.is_done && "✓"}
                  </span>
                  <span
                    className={
                      item.is_done ? "text-slate-400 line-through" : "text-slate-800"
                    }
                  >
                    {item.name}
                  </span>
                </button>
              </form>
              {/* 削除 */}
              <form action={deleteChecklistItem}>
                <input type="hidden" name="event_id" value={eventId} />
                <input type="hidden" name="id" value={item.id} />
                <button
                  type="submit"
                  aria-label={`${item.name}を削除`}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-slate-300 hover:bg-rose-50 hover:text-rose-500"
                >
                  ✕
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      {/* 追加フォーム */}
      <form action={addChecklistItem} className="flex gap-2">
        <input type="hidden" name="event_id" value={eventId} />
        <input
          name="name"
          required
          maxLength={100}
          placeholder="持ち物を追加(例:水筒)"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
        />
        <button
          type="submit"
          className="shrink-0 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2 text-sm font-semibold text-white hover:from-indigo-600 hover:to-violet-600 transition-all"
        >
          追加
        </button>
      </form>

      {/* セットで追加 */}
      {(() => {
        const presetButtons = PRESETS.map((preset) => {
          const newItems = preset.items.filter((item) => !names.has(item));
          if (newItems.length === 0) return null;
          return (
            <form key={preset.label} action={addChecklistPreset}>
              <input type="hidden" name="event_id" value={eventId} />
              <input type="hidden" name="names" value={JSON.stringify(newItems)} />
              <button
                type="submit"
                className="rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {preset.label}
              </button>
            </form>
          );
        }).filter(Boolean);
        if (presetButtons.length === 0) return null;
        return (
          <div className="mt-3">
            <p className="mb-1.5 text-xs text-slate-500">セットで追加</p>
            <div className="flex flex-wrap gap-1.5">{presetButtons}</div>
          </div>
        );
      })()}

      {/* よく使う持ち物 */}
      {suggestions.length > 0 && (
        <div className="mt-3">
          <p className="mb-1.5 text-xs text-slate-500">よく使う持ち物</p>
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((name) => (
              <form key={name} action={addChecklistItem}>
                <input type="hidden" name="event_id" value={eventId} />
                <input type="hidden" name="name" value={name} />
                <button
                  type="submit"
                  className="rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  + {name}
                </button>
              </form>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
