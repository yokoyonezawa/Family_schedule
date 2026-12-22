// ログイン画面・登録画面の外枠
export function AuthCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex flex-1 items-center justify-center bg-gradient-to-br from-indigo-50 to-violet-50 px-4 py-10">
      <div className="w-full max-w-md">
        <p className="mb-2 text-center text-4xl">👨‍👩‍👧‍👦</p>
        <h1 className="mb-6 text-center text-2xl font-bold text-slate-800">
          {title}
        </h1>
        <div className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-md">
          {children}
        </div>
      </div>
    </main>
  );
}

export const authInputClass =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none";
