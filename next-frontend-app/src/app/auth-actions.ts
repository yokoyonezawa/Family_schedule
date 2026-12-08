"use server";

// ログイン・ユーザー登録・ログアウトの処理

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { API_URL, apiFetch } from "@/lib/api";
import { firstError } from "@/lib/errors";
import { TOKEN_COOKIE } from "@/lib/constants";

// トークンをCookieに保存する(1年間ログインしたままにする)
async function saveToken(token: string) {
  (await cookies()).set(TOKEN_COOKIE, token, {
    httpOnly: true, // JavaScriptから読めないようにする(安全のため)
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

async function postJson(path: string, body: unknown) {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, data };
}

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function login(formData: FormData) {
  const email = text(formData, "email");
  const { ok, status, data } = await postJson("/login", {
    email,
    password: String(formData.get("password") ?? ""),
  });

  if (!ok) {
    const params = new URLSearchParams({
      error: firstError(data, "ログインに失敗しました", status),
      email,
    });
    redirect(`/login?${params.toString()}`);
  }

  await saveToken(data.token);
  redirect("/");
}

export async function register(formData: FormData) {
  const mode = text(formData, "mode") === "join" ? "join" : "create";
  const input = {
    mode,
    name: text(formData, "name"),
    email: text(formData, "email"),
    family_name: text(formData, "family_name"),
    invite_code: text(formData, "invite_code"),
  };

  const { ok, status, data } = await postJson("/register", {
    ...input,
    password: String(formData.get("password") ?? ""),
    password_confirmation: String(formData.get("password_confirmation") ?? ""),
  });

  if (!ok) {
    // 入力した内容(パスワード以外)を残したまま登録画面に戻る
    const params = new URLSearchParams({
      ...input,
      code: input.invite_code,
      error: firstError(data, "登録に失敗しました", status),
    });
    redirect(`/register?${params.toString()}`);
  }

  await saveToken(data.token);
  redirect("/");
}

export async function logout() {
  // Laravel側のトークンも無効にする(失敗してもCookieは消す)
  await apiFetch("/logout", { method: "POST" }).catch(() => null);
  (await cookies()).delete(TOKEN_COOKIE);
  redirect("/login");
}
