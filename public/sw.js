/// <reference lib="webworker" />

/** @type {ServiceWorkerGlobalScope} */
const sw = self;

sw.addEventListener("install", (event) => {
  event.waitUntil(sw.skipWaiting());
});

sw.addEventListener("activate", (event) => {
  event.waitUntil(sw.clients.claim());
});

sw.addEventListener("push", (event) => {
  if (!event.data) return;

  const payload = event.data.json();
  const title = payload.title || "LunarTracker";
  const options = {
    body: payload.body || "",
    icon: "/icon-192x192.png",
    badge: "/badge-72x72.png",
    image: payload.image || undefined,
    data: {
      url: payload.url || "/",
      shareUrl: payload.shareUrl || "/?share=today",
      title,
      body: payload.body || "",
      image: payload.image || null,
    },
    actions: [
      { action: "share", title: "Share Card" },
      { action: "snooze", title: "Remind later" },
    ],
  };

  event.waitUntil(sw.registration.showNotification(title, options));
});

sw.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const notificationData = event.notification.data || {};

  if (event.action === "snooze") {
    event.waitUntil(
      (async () => {
        const subscription =
          await sw.registration.pushManager.getSubscription();
        if (!subscription) return;

        const response = await fetch("/api/push/snooze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            endpoint: subscription.endpoint,
            ddelayMinutes: 30,
            notification: {
              title: notificationData.title,
              body: notificationData.body,
              image: notificationData.image,
              url: notificationData.url,
              shareUrl: notificationData.shareUrl,
            },
          }),
        });

        if (!response.ok) {
          throw new Error(
            `Could not snooze notification (${response.status}).`,
          );
        }
      })(),
    );
    return;
  }

  const requestedUrl =
    event.action === "share"
      ? notificationData.shareUrl || "/?share=today"
      : notificationData.url || "/";

  event.waitUntil(
    (async () => {
      const targetUrl = new URL(requestedUrl, sw.location.origin);
      if (targetUrl.origin !== sw.location.origin) {
        targetUrl.href = new URL("/", sw.location.origin).href;
      }

      const windows = await sw.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      const existingWindow = windows.find(
        (client) => new URL(client.url).origin === sw.location.origin,
      );

      if (existingWindow) {
        await existingWindow.navigate(targetUrl.href);
        await existingWindow.focus();
        return;
      }

      await sw.clients.openWindow(targetUrl.href);
    })(),
  );
});
