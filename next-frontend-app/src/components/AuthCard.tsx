// ログイン画面・登録画面の外枠
export function AuthCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex flex-1 items-center justify-center bg-sky-50 px-4 py-10">
      <div className="w-full max-w-md">
        <p className="mb-2 text-center text-4xl">👨‍👩‍👧‍👦</p>
        <h1 className="mb-6 text-center text-2xl font-bold text-slate-800">
          {title}
        </h1>
        <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-sm">
          {children}
        </div>
      </div>
    </main>
  );
}

export const authInputClass =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none";
