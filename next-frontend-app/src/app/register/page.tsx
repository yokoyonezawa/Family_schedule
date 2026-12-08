import Link from "next/link";
import { AuthCard, authInputClass } from "@/components/AuthCard";
import { register } from "../auth-actions";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const value = (key: string) =>
    typeof params[key] === "string" ? (params[key] as string) : "";

  // 招待リンク(/register?mode=join&code=XXXX)から来たら「参加する」を選んだ状態にする
  const mode = value("mode") === "join" || value("code") ? "join" : "create";
  const error = value("error");

  const tabClass = (active: boolean) =>
    `flex-1 rounded-lg py-2 text-center text-sm font-medium ${
      active ? "bg-white text-sky-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
    }`;

  return (
    <AuthCard title="ユーザー登録">
      {/* 「家族を作る」「家族に参加する」の切り替え */}
      <div className="mb-5 flex gap-1 rounded-xl bg-slate-100 p-1">
        <Link href="/register?mode=create" className={tabClass(mode === "create")}>
          新しく家族を作る
        </Link>
        <Link href="/register?mode=join" className={tabClass(mode === "join")}>
          招待コードで参加
        </Link>
      </div>

      <form action={register} className="space-y-4">
        <input type="hidden" name="mode" value={mode} />

        {error && (
          <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-600">
            {error}
          </p>
        )}

        {mode === "create" ? (
          <label className="block">
            <span className="text-sm font-medium text-slate-700">家族の名前</span>
            <input
              name="family_name"
              required
              placeholder="例：米澤家"
              defaultValue={value("family_name")}
              className={authInputClass}
            />
          </label>
        ) : (
          <label className="block">
            <span className="text-sm font-medium text-slate-700">招待コード</span>
            <input
              name="invite_code"
              required
              placeholder="家族から届いた8文字のコード"
              defaultValue={value("code")}
              className={`${authInputClass} font-mono uppercase tracking-widest`}
            />
          </label>
        )}

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            あなたの名前(カレンダーに表示されます)
          </span>
          <input
            name="name"
            required
            placeholder="例：ママ"
            defaultValue={value("name")}
            className={authInputClass}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">メールアドレス</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            defaultValue={value("email")}
            className={authInputClass}
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">
              パスワード(8文字以上)
            </span>
            <input
              type="password"
              name="password"
              required
              minLength={8}
              autoComplete="new-password"
              className={authInputClass}
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">
              パスワード(確認)
            </span>
            <input
              type="password"
              name="password_confirmation"
              required
              minLength={8}
              autoComplete="new-password"
              className={authInputClass}
            />
          </label>
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-sky-600 py-2.5 font-semibold text-white hover:bg-sky-700"
        >
          {mode === "create" ? "家族を作って登録する" : "家族に参加して登録する"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        登録済みの方は{" "}
        <Link href="/login" className="font-medium text-sky-700 hover:underline">
          ログイン
        </Link>
      </p>
    </AuthCard>
  );
}
