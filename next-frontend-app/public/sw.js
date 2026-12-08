// Service Worker(アプリの裏で動くプログラム)
// アプリやブラウザを閉じていても、プッシュ通知を受け取って表示する

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Laravel からプッシュ通知が届いたとき
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }

  event.waitUntil(
    (async () => {
      await self.registration.showNotification(
        data.title || "家族のスケジュール",
        {
          body: data.body || "",
          icon: "/icon-192.png",
          badge: "/icon-192.png",
          tag: data.tag,
          data: { url: data.url || "/" },
        },
      );

      // ホーム画面のアイコンに未読数のバッジを付ける(対応している端末のみ)
      if (typeof data.badge_count === "number" && self.navigator.setAppBadge) {
        try {
          await self.navigator.setAppBadge(data.badge_count);
        } catch {
          // 対応していなければ何もしない
        }
      }
    })(),
  );
});

// 通知をタップしたとき:アプリを開いて、その予定のページを表示する
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/", self.location.origin).href;

  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      for (const client of windows) {
        if ("focus" in client) {
          await client.navigate(url).catch(() => {});
          return client.focus();
        }
      }
      return self.clients.openWindow(url);
    })(),
  );
});
