// LaravelのAPIとやりとりする処理(Next.jsのサーバー側で動く)

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { TOKEN_COOKIE } from "./constants";

export const API_URL = process.env.API_URL ?? "http://localhost/api";

export type Member = {
  id: number;
  name: string;
  color: string;
  user_id: number | null;
};

export type Event = {
  id: number;
  title: string;
  starts_at: string;
  ends_at: string | null;
  memo: string | null;
  reminder: string;
  members: Member[];
  checklist_items?: ChecklistItem[]; // 詳細ページで取得したときだけ入る
  checklist_items_count?: number; // 一覧で取得したときだけ入る
  checklist_done_count?: number;
};

export type ChecklistItem = {
  id: number;
  name: string;
  is_done: boolean;
};

export type AppNotification = {
  id: string;
  data: {
    event_id: number;
    title: string;
    starts_at: string;
    memo: string | null;
    remaining_items?: string[];
    message: string;
  };
  read_at: string | null;
  created_at: string;
};

export type NotificationList = {
  unread_count: number;
  items: AppNotification[];
};

export type Me = {
  id: number;
  name: string;
  email: string;
  family: { id: number; name: string; invite_code: string };
};

// Cookieに保存したトークンを取り出す
export async function getToken() {
  return (await cookies()).get(TOKEN_COOKIE)?.value;
}

// トークンを付けてLaravelのAPIを呼ぶ。ログインが切れていたらログイン画面へ
export async function apiFetch(path: string, init: RequestInit = {}) {
  const token = await getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (res.status === 401) {
    redirect("/login");
  }
  return res;
}

async function get<T>(path: string): Promise<T> {
  const res = await apiFetch(path);
  if (!res.ok) {
    throw new Error(`データの取得に失敗しました (${res.status}: ${path})`);
  }
  return res.json();
}

// 期間を指定して予定を取得(from, to は "2026-12-01" の形)
export function getEvents(from: string, to: string) {
  return get<Event[]>(`/events?from=${from}&to=${to}`);
}

// 家族メンバーを取得
export function getMembers() {
  return get<Member[]>("/members");
}

// ログイン中のユーザーと家族の情報を取得
export function getMe() {
  return get<Me>("/me");
}

// 予定を1件取得(見つからなければ null)
export async function getEvent(id: string): Promise<Event | null> {
  const res = await apiFetch(`/events/${encodeURIComponent(id)}`);
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`データの取得に失敗しました (${res.status}: /events/${id})`);
  }
  return res.json();
}

// お知らせ(リマインド通知)の一覧と未読数を取得
export function getNotifications() {
  return get<NotificationList>("/notifications");
}

// プッシュ通知用の公開鍵(Laravel の .env に設定したもの)
export async function getPushPublicKey() {
  const { public_key } = await get<{ public_key: string | null }>("/push/public-key");
  return public_key;
}
