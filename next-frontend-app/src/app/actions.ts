"use server";

// フォームから呼ばれる処理(Next.jsのサーバー側で動き、LaravelのAPIを呼ぶ)

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { firstError } from "@/lib/errors";

// LaravelのAPIにデータを送る。失敗したらエラーメッセージを返す
async function send(
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
): Promise<string | null> {
  const res = await apiFetch(path, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (res.ok) return null;
  const data = await res.json().catch(() => null);
  return firstError(data, `保存に失敗しました (${res.status})`, res.status);
}

function backTo(date: string, error?: string | null) {
  const params = new URLSearchParams({ month: date.slice(0, 7), date });
  if (error) params.set("error", error);
  return `/?${params.toString()}`;
}

// フォームの値を、Laravelに送る予定データの形にする
function eventBody(formData: FormData) {
  const date = String(formData.get("date") ?? "");
  const startTime = String(formData.get("start_time") || "00:00");
  const endTime = String(formData.get("end_time") ?? "");
  const memo = String(formData.get("memo") ?? "").trim();
  return {
    date,
    body: {
      title: String(formData.get("title") ?? "").trim(),
      starts_at: `${date} ${startTime}`,
      ends_at: endTime ? `${date} ${endTime}` : null,
      memo: memo || null,
      reminder: String(formData.get("reminder") || "none"),
      member_ids: formData.getAll("member_ids").map(Number),
    },
  };
}

// ---------- 予定 ----------

export async function createEvent(formData: FormData) {
  const { date, body } = eventBody(formData);
  // 持ち物は「1行に1つ」で入力してもらう
  const checklist = String(formData.get("checklist") ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const error = await send("POST", "/events", { ...body, checklist });
  revalidatePath("/");
  redirect(backTo(date, error));
}

export async function updateEvent(formData: FormData) {
  const id = String(formData.get("id"));
  const { date, body } = eventBody(formData);
  const error = await send("PUT", `/events/${id}`, body);
  if (error) {
    redirect(`/events/${id}?error=${encodeURIComponent(error)}`);
  }
  revalidatePath("/");
  redirect(backTo(date));
}

export async function deleteEvent(formData: FormData) {
  const id = String(formData.get("id"));
  const date = String(formData.get("date"));
  const error = await send("DELETE", `/events/${id}`);
  revalidatePath("/");
  redirect(backTo(date, error && "削除に失敗しました"));
}

// ---------- 家族メンバー ----------

function membersPage(error?: string | null) {
  return error ? `/members?error=${encodeURIComponent(error)}` : "/members";
}

export async function createMember(formData: FormData) {
  const error = await send("POST", "/members", {
    name: String(formData.get("name") ?? "").trim(),
    color: String(formData.get("color") ?? ""),
  });
  revalidatePath("/members");
  redirect(membersPage(error));
}

export async function updateMember(formData: FormData) {
  const id = String(formData.get("id"));
  const error = await send("PUT", `/members/${id}`, {
    name: String(formData.get("name") ?? "").trim(),
    color: String(formData.get("color") ?? ""),
  });
  revalidatePath("/members");
  redirect(membersPage(error));
}

export async function deleteMember(formData: FormData) {
  const id = String(formData.get("id"));
  const error = await send("DELETE", `/members/${id}`);
  revalidatePath("/members");
  redirect(membersPage(error && "削除に失敗しました"));
}

// ---------- 家族 ----------

export async function updateFamilyName(formData: FormData) {
  const error = await send("PUT", "/family", {
    name: String(formData.get("name") ?? "").trim(),
  });
  revalidatePath("/");
  revalidatePath("/members");
  redirect(membersPage(error));
}

// ---------- 招待コード ----------

export async function regenerateInviteCode() {
  const error = await send("POST", "/family/invite-code");
  revalidatePath("/members");
  redirect(membersPage(error));
}

// ---------- お知らせ ----------

// お知らせを既読にして、その予定のページを開く
export async function openNotification(formData: FormData) {
  const id = String(formData.get("id"));
  const eventId = String(formData.get("event_id"));
  await send("POST", `/notifications/${encodeURIComponent(id)}/read`);
  revalidatePath("/");
  redirect(`/events/${eventId}`);
}

export async function readAllNotifications() {
  await send("POST", "/notifications/read-all");
  revalidatePath("/");
  redirect("/notifications");
}

// ---------- プッシュ通知 ----------
// (画面のボタンから呼ばれ、エラーメッセージ(なければ null)を返す)

export async function savePushSubscription(subscription: {
  endpoint?: string;
  keys?: Record<string, string>;
  content_encoding?: string;
}) {
  return send("POST", "/push-subscriptions", subscription);
}

export async function deletePushSubscription(endpoint: string) {
  return send("DELETE", "/push-subscriptions", { endpoint });
}

export async function sendTestPush() {
  return send("POST", "/push/test");
}

// ---------- 持ち物リスト ----------

function eventPage(eventId: string, error?: string | null) {
  return error
    ? `/events/${eventId}?error=${encodeURIComponent(error)}`
    : `/events/${eventId}`;
}

export async function addChecklistItem(formData: FormData) {
  const eventId = String(formData.get("event_id"));
  const error = await send("POST", `/events/${eventId}/checklist-items`, {
    name: String(formData.get("name") ?? "").trim(),
  });
  revalidatePath("/");
  if (error) redirect(eventPage(eventId, error));
  revalidatePath(eventPage(eventId));
}

export async function toggleChecklistItem(formData: FormData) {
  const eventId = String(formData.get("event_id"));
  const id = String(formData.get("id"));
  const error = await send("PATCH", `/checklist-items/${id}`, {
    is_done: formData.get("is_done") === "1",
  });
  revalidatePath("/");
  if (error) redirect(eventPage(eventId, error));
  revalidatePath(eventPage(eventId));
}

export async function deleteChecklistItem(formData: FormData) {
  const eventId = String(formData.get("event_id"));
  const id = String(formData.get("id"));
  const error = await send("DELETE", `/checklist-items/${id}`);
  revalidatePath("/");
  if (error) redirect(eventPage(eventId, error));
  revalidatePath(eventPage(eventId));
}

export async function addChecklistPreset(formData: FormData) {
  const eventId = String(formData.get("event_id"));
  let names: string[];
  try {
    names = JSON.parse(String(formData.get("names") ?? "[]")) as string[];
  } catch {
    names = [];
  }
  if (names.length === 0) return;
  const error = await send("POST", `/events/${eventId}/checklist-items/bulk`, { names });
  revalidatePath("/");
  if (error) redirect(eventPage(eventId, error));
  revalidatePath(eventPage(eventId));
}
