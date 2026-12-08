"use client";

import { useEffect, useState, useTransition } from "react";
import {
  deletePushSubscription,
  savePushSubscription,
  sendTestPush,
} from "@/app/actions";

type Status = "loading" | "unsupported" | "no-key" | "denied" | "off" | "on";

// VAPIDの公開鍵(文字列)を、ブラウザが受け付ける形に変換する
function toUint8Array(base64: string) {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const raw = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

async function checkStatus(publicKey: string | null): Promise<Status> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
    return "unsupported";
  }
  if (!publicKey) return "no-key";
  if (Notification.permission === "denied") return "denied";
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.getSubscription();
  return subscription ? "on" : "off";
}

// 「このブラウザで通知を受け取る」ボタン
export function PushToggle({ publicKey }: { publicKey: string | null }) {
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let active = true;
    checkStatus(publicKey).then((s) => {
      if (active) setStatus(s);
    });
    return () => {
      active = false;
    };
  }, [publicKey]);

  const enable = () =>
    startTransition(async () => {
      setMessage(null);
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus(permission === "denied" ? "denied" : "off");
        return;
      }
      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: toUint8Array(publicKey!),
      });
      const json = subscription.toJSON();
      const error = await savePushSubscription({
        endpoint: json.endpoint,
        keys: json.keys,
        content_encoding: PushManager.supportedContentEncodings?.[0] ?? "aes128gcm",
      });
      if (error) {
        await subscription.unsubscribe();
        setMessage(error);
        return;
      }
      setStatus("on");
      setMessage("このブラウザで通知を受け取れるようになりました");
    });

  const disable = () =>
    startTransition(async () => {
      setMessage(null);
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await deletePushSubscription(subscription.endpoint);
        await subscription.unsubscribe();
      }
      setStatus("off");
    });

  const test = () =>
    startTransition(async () => {
      const error = await sendTestPush();
      setMessage(error ?? "テスト通知を送りました。数秒で届きます");
    });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="font-medium text-slate-800">📱 プッシュ通知</p>
      <p className="mt-1 text-sm text-slate-500">
        アプリを閉じていても、リマインドがこのパソコン・スマホに届きます
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {status === "loading" && (
          <span className="text-sm text-slate-400">確認中…</span>
        )}
        {status === "unsupported" && (
          <span className="text-sm text-slate-500">
            このブラウザはプッシュ通知に対応していません。iPhoneの場合は、Safariの共有ボタンから「ホーム画面に追加」して、追加したアイコンから開いてください
          </span>
        )}
        {status === "no-key" && (
          <span className="text-sm text-rose-600">
            サーバーにプッシュ通知の鍵が設定されていません(Laravelで webpush:keys を実行してください)
          </span>
        )}
        {status === "denied" && (
          <span className="text-sm text-rose-600">
            通知がブロックされています。ブラウザのアドレスバーの左にあるアイコンから、通知を「許可」にしてください
          </span>
        )}
        {status === "off" && (
          <button
            type="button"
            onClick={enable}
            disabled={pending}
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
          >
            {pending ? "設定中…" : "このブラウザで通知を受け取る"}
          </button>
        )}
        {status === "on" && (
          <>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
              ✓ 通知オン
            </span>
            <button
              type="button"
              onClick={test}
              disabled={pending}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              テスト通知を送る
            </button>
            <button
              type="button"
              onClick={disable}
              disabled={pending}
              className="text-sm text-slate-400 hover:text-slate-600 hover:underline disabled:opacity-50"
            >
              通知をオフにする
            </button>
          </>
        )}
      </div>

      {message && <p className="mt-3 text-sm text-slate-600">{message}</p>}
    </div>
  );
}
