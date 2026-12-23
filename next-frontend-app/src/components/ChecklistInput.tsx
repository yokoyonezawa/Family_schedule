"use client";

import { useState } from "react";
import { PRESETS } from "@/lib/presets";

// 予定作成ポップアップの持ち物入力欄。プリセットボタンでまとめて入力できる
export function ChecklistInput() {
  const [value, setValue] = useState("");

  function applyPreset(items: string[]) {
    setValue((prev) => {
      const existing = new Set(
        prev.split("\n").map((l) => l.trim()).filter(Boolean),
      );
      const toAdd = items.filter((item) => !existing.has(item));
      if (toAdd.length === 0) return prev;
      const lines = prev.split("\n").map((l) => l.trim()).filter(Boolean);
      return [...lines, ...toAdd].join("\n");
    });
  }

  return (
    <div>
      <span className="text-sm font-medium text-slate-700">🎒 持ち物</span>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => applyPreset(preset.items)}
            className="rounded-full border border-slate-200 px-2.5 py-0.5 text-xs text-slate-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
          >
            {preset.label}
          </button>
        ))}
      </div>
      <textarea
        name="checklist"
        rows={3}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={"水筒\nお弁当\nレジャーシート"}
        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
      />
      <span className="mt-1 block text-xs text-slate-500">
        1行に1つ。あとから予定のページでチェック・追加できます
      </span>
    </div>
  );
}
