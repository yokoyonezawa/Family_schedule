// リマインド(通知)のタイミングを選ぶ欄

export const REMINDER_OPTIONS = [
  { value: "none", label: "通知しない" },
  { value: "day_before_20", label: "前日の夜 20:00" },
  { value: "morning_7", label: "当日の朝 7:00" },
  { value: "hour_before", label: "1時間前" },
] as const;

export function reminderLabel(value: string) {
  return REMINDER_OPTIONS.find((o) => o.value === value)?.label ?? "通知しない";
}

export function ReminderSelect({ defaultValue = "none" }: { defaultValue?: string }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">🔔 リマインド</span>
      <select
        name="reminder"
        defaultValue={defaultValue}
        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
      >
        {REMINDER_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
