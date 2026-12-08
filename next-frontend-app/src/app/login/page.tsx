import Link from "next/link";
import { AuthCard, authInputClass } from "@/components/AuthCard";
import { login } from "../auth-actions";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const error = typeof params.error === "string" ? params.error : null;
  const email = typeof params.email === "string" ? params.email : "";

  return (
    <AuthCard title="ログイン">
      <form action={login} className="space-y-4">
        {error && (
          <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-600">
            {error}
          </p>
        )}

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            メールアドレス
          </span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            defaultValue={email}
            className={authInputClass}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">パスワード</span>
          <input
            type="password"
            name="password"
            required
            autoComplete="current-password"
            className={authInputClass}
          />
        </label>

        <button
          type="submit"
          className="w-full rounded-lg bg-sky-600 py-2.5 font-semibold text-white hover:bg-sky-700"
        >
          ログイン
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        はじめての方は{" "}
        <Link href="/register" className="font-medium text-sky-700 hover:underline">
          ユーザー登録
        </Link>
      </p>
    </AuthCard>
  );
}
