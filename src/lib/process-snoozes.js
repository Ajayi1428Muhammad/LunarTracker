import * as webpush from "web-push";
import { prisma } from "@/lib/prisma";

function configureWebPush() {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;

  if (!publicKey || !privateKey) {
    throw new Error(
      "Both VAPID keys must be configured to send push notifications.",
    );
  }

  webpush.setVapidDetails(
    "https://lunartracker-ng.vercel.app",
    publicKey,
    privateKey,
  );
}

export async function processDueSnoozes() {
  configureWebPush();

  const now = new Date();
  const snoozes = await prisma.snoozedNotification.findMany({
    where: { sendAt: { lte: now } },
    include: { subscription: true },
    orderBy: { sendAt: "asc" },
  });

  const results = { sent: 0, discarded: 0, failed: 0 };

  for (const snooze of snoozes) {
    if (!snooze.subscription.isActive) {
      await prisma.snoozedNotification.delete({ where: { id: snooze.id } });
      results.discarded += 1;
      continue;
    }

    try {
      await webpush.sendNotification(
        {
          endpoint: snooze.subscription.endpoint,
          keys: {
            p256dh: snooze.subscription.p256dh,
            auth: snooze.subscription.auth,
          },
        },
        JSON.stringify(snooze.payload),
      );

      await prisma.snoozedNotification.delete({ where: { id: snooze.id } });
      results.sent += 1;
    } catch (error) {
      if (error?.statusCode === 404 || error?.statusCode === 410) {
        await prisma.$transaction([
          prisma.pushSubscription.update({
            where: { id: snooze.subscription.id },
            data: { isActive: false },
          }),
          prisma.snoozedNotification.delete({ where: { id: snooze.id } }),
        ]);
        results.discarded += 1;
        continue;
      }

      results.failed += 1;
      console.error(`Snoozed notification ${snooze.id} failed:`, error);
    }
  }

  return results;
}
