import * as webpush from "web-push";
import { prisma } from "@/lib/prisma";

webpush.setVapidDetails(
  "mailto:tusqaa1428@gmail.com",
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY,
);

export async function sendPushToDevice(subscription, payload) {
  try {
    await webpush.sendNotification(
      {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.p256dh,
          auth: subscription.auth,
        },
      },
      JSON.stringify(payload),
    );
    return { ok: true };
  } catch (err) {
    // 410 Gone or 404 Not Found means the user revoked permission or uninstalled the browser
    if (err.statusCode === 410 || err.statusCode === 404) {
      await prisma.pushSubscription.update({
        where: { id: subscription.id },
        data: { isActive: false },
      });
    }
    return { ok: false, error: err.message };
  }
}
