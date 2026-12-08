import Link from "next/link";
import { headers } from "next/headers";
import { getMe, getMembers } from "@/lib/api";
import { ConfirmButton } from "@/components/ConfirmButton";
import { CopyButton } from "@/components/CopyButton";
import {
  createMember,
  deleteMember,
  regenerateInviteCode,
  updateFamilyName,
  updateMember,
} from "../actions";
import { logout } from "../auth-actions";

const COLOR_CHOICES = [
  "#0ea5e9",
  "#f43f5e",
  "#f59e0b",
  "#10b981",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
  "#f97316",
];

// 家族メンバーの登録・編集・削除ページ
export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const error = typeof query.error === "string" ? query.error : null;
  const [members, me] = await Promise.all([getMembers(), getMe()]);

  // 招待リンク(開くと招待コードが入った状態の登録画面になる)
  const host = (await headers()).get("host") ?? "localhost:3000";
  const inviteUrl = `http://${host}/register?mode=join&code=${me.family.invite_code}`;
  const nextColor = COLOR_CHOICES[members.length % COLOR_CHOICES.length];

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-6">
      <Link href="/" className="text-sm text-sky-700 hover:underline">
        ‹ カレンダーに戻る
      </Link>
      <h1 className="mb-1 mt-4 text-xl font-bold text-slate-800">
        ⚙️ 家族の管理
      </h1>
      <p className="mb-5 text-sm text-slate-500">
        名前と色を変えたら「保存」を押してください
      </p>

      {error && (
        <p className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-600">
          {error}
        </p>
      )}

      {/* 家族の名前 */}
      <h2 className="mb-2 font-semibold text-slate-800">🏠 家族の名前</h2>
      <form
        action={updateFamilyName}
        className="mb-8 flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
      >
        <input
          name="name"
          required
          defaultValue={me.family.name}
          placeholder="例：米澤家"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 focus:border-sky-500 focus:outline-none"
        />
        <button
          type="submit"
          className="shrink-0 rounded-lg bg-slate-800 px-3 py-1.5 text-sm text-white hover:bg-slate-700"
        >
          保存
        </button>
      </form>
      <p className="-mt-6 mb-8 text-xs text-slate-500">
        カレンダーの上に「{me.family.name}のスケジュール」と表示されます(家族全員に共通です)
      </p>

      <h2 className="mb-2 font-semibold text-slate-800">👨‍👩‍👧‍👦 メンバー</h2>

      {/* 登録済みの家族 */}
      <ul className="space-y-2">
        {members.map((m) => (
          <li
            key={m.id}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
          >
            <form action={updateMember} className="flex flex-1 items-center gap-2">
              <input type="hidden" name="id" value={m.id} />
              <input
                type="color"
                name="color"
                defaultValue={m.color}
                aria-label={`${m.name}の色`}
                className="h-9 w-10 shrink-0 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
              />
              <input
                name="name"
                required
                defaultValue={m.name}
                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 focus:border-sky-500 focus:outline-none"
              />
              {m.user_id && (
                <span
                  title="この人はログインできます"
                  className="shrink-0 rounded-full bg-sky-100 px-2 py-0.5 text-xs text-sky-700"
                >
                  {m.user_id === me.id ? "あなた" : "🔑"}
                </span>
              )}
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-slate-800 px-3 py-1.5 text-sm text-white hover:bg-slate-700"
              >
                保存
              </button>
            </form>
            <form action={deleteMember}>
              <input type="hidden" name="id" value={m.id} />
              <ConfirmButton
                message={`「${m.name}」を削除しますか？\n(予定は残りますが、${m.name}との紐づけは外れます)`}
                className="shrink-0 rounded-lg px-2 py-1.5 text-sm text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                削除
              </ConfirmButton>
            </form>
          </li>
        ))}
        {members.length === 0 && (
          <li className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 shadow-sm">
            まだ家族が登録されていません
          </li>
        )}
      </ul>

      {/* 新しく追加 */}
      <h2 className="mb-2 mt-8 font-semibold text-slate-800">家族を追加</h2>
      <form
        action={createMember}
        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
      >
        <input
          type="color"
          name="color"
          defaultValue={nextColor}
          aria-label="色"
          className="h-9 w-10 shrink-0 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
        />
        <input
          name="name"
          required
          placeholder="例：おばあちゃん"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 focus:border-sky-500 focus:outline-none"
        />
        <button
          type="submit"
          className="shrink-0 rounded-lg bg-sky-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-sky-700"
        >
          追加
        </button>
      </form>

      {/* 家族を招待する */}
      <h2 className="mb-2 mt-10 font-semibold text-slate-800">
        ✉️ 家族を招待する
      </h2>
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-600">
          パパなど、ほかの家族にも使ってもらうときは、招待リンクか招待コードを送ってください。
          登録すると「{me.family.name}」のカレンダーを一緒に見られるようになります。
        </p>
        <div>
          <p className="mb-1 text-xs font-medium text-slate-500">招待リンク</p>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={inviteUrl}
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-600"
            />
            <CopyButton text={inviteUrl} />
          </div>
        </div>
        <div>
          <p className="mb-1 text-xs font-medium text-slate-500">招待コード</p>
          <div className="flex items-center gap-2">
            <span className="flex-1 font-mono text-2xl font-bold tracking-widest text-slate-800">
              {me.family.invite_code}
            </span>
            <CopyButton text={me.family.invite_code} />
          </div>
        </div>
        <form action={regenerateInviteCode}>
          <ConfirmButton
            message={"招待コードを作り直しますか？\n(今のコードとリンクは使えなくなります)"}
            className="text-xs text-slate-400 hover:text-slate-600 hover:underline"
          >
            招待コードを作り直す
          </ConfirmButton>
        </form>
      </div>

      {/* アカウント */}
      <h2 className="mb-2 mt-10 font-semibold text-slate-800">👤 アカウント</h2>
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="min-w-0 text-sm">
          <p className="font-medium text-slate-800">{me.name}</p>
          <p className="truncate text-slate-500">{me.email}</p>
        </div>
        <form action={logout}>
          <ConfirmButton
            message="ログアウトしますか？"
            className="shrink-0 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
          >
            ログアウト
          </ConfirmButton>
        </form>
      </div>
    </main>
  );
}
