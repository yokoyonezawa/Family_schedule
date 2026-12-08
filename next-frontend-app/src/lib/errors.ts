// Laravelのエラー(JSON)から、画面に出すエラーメッセージを作る
export function firstError(data: unknown, fallback: string, status?: number): string {
  // サーバー側のエラー(500など)は英語の詳しい内容が返ってくるので、日本語の案内にする
  if (status !== undefined && status >= 500) {
    return `サーバーでエラーが起きました(${status})。Laravelのターミナルやログを確認してください`;
  }
  const body = data as { message?: string; errors?: Record<string, string[]> } | null;
  const fromErrors = body?.errors ? Object.values(body.errors)[0]?.[0] : undefined;
  return fromErrors ?? body?.message ?? fallback;
}
