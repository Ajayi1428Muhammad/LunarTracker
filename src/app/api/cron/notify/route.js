import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendPushToDevice } from "@/lib/sendPush";
import { MONTHS, MONTHSTART } from "@/lib/month";

// Helper: get current date & hour in Nigeria (WAT = Africa/Lagos)
function getLagosTimeParts() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return {
    dateKey: `${map.year}-${map.month}-${map.day}`, // e.g. "2026-12-13"
    hour: Number(map.hour), // 0 - 23 in WAT
  };
}

// Helper: calculate current Hijri day/month/year from src/lib/month.js
function getCurrentHijriSummary() {
  const start = new Date(`${MONTHSTART.startDate}T00:00:00Z`);
  const now = new Date();
  const diffDays = Math.floor((now - start) / (1000 * 60 * 60 * 24));
  const hijriDay = Math.max(1, diffDays + 1);
  const monthName = MONTHS[MONTHSTART.month] || "Hijri Month";
  return `${hijriDay} ${monthName} ${MONTHSTART.year} AH`;
}

export async function GET(request) {
  // 1. Verify request came from cron-job.org using CRON_SECRET
  const authHeader = request.headers.get("authorization");
  if (
    process.env.CRON_SECRET &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    "https://your-actual-vercel-domain.vercel.app";

  // 2. Process any due 30-minute snoozes first
  const dueSnoozes = await prisma.snoozedNotification.findMany({
    where: { sendAt: { lte: new Date() } },
    include: { subscription: true },
  });

  let snoozesSent = 0;
  for (const item of dueSnoozes) {
    if (item.subscription?.isActive) {
      await sendPushToDevice(item.subscription, item.payload);
      snoozesSent++;
    }
    await prisma.snoozedNotification.delete({ where: { id: item.id } });
  }

  // 3. Check if it is 7:00 AM (hour === 7) or 7:00 PM (hour === 19) in Lagos
  const { searchParams } = new URL(request.url);
  const forcedSlot = searchParams.get("slot"); // optional ?slot=morning or ?slot=evening for manual testing
  const { dateKey, hour } = getLagosTimeParts();

  let eventKey = null;
  if (forcedSlot === "morning" || hour === 7) {
    eventKey = "MORNING_REMINDER";
  } else if (forcedSlot === "evening" || hour === 19) {
    eventKey = "EVENING_TRANSITION";
  }

  // If it's neither 7 AM nor 7 PM WAT, stop after processing snoozes
  if (!eventKey) {
    return NextResponse.json({
      success: true,
      snoozesSent,
      scheduledSent: 0,
      message: `Checked at WAT hour ${hour} — outside 7 AM / 7 PM window`,
    });
  }

  // 4. Find all active subscribers who enabled this alert and haven't received today's key yet
  const sentKey = `${dateKey}-${eventKey}`;
  const hijriText = getCurrentHijriSummary();

  const payload =
    eventKey === "MORNING_REMINDER"
      ? {
          title: `Today is ${hijriText}`,
          body: "Tap to view today's lunar calendar or share today's Hijri card.",
          image: `${appUrl}/opengraph-image`,
          url: "/",
          shareUrl: "/?share=today",
        }
      : {
          title: `Maghrib Transition • ${hijriText}`,
          body: "A new Islamic evening has begun. Check the updated Hijri date.",
          image: `${appUrl}/opengraph-image`,
          url: "/",
          shareUrl: "/?share=today",
        };

  const targets = await prisma.subscriptionPreference.findMany({
    where: {
      eventKey,
      enabled: true,
      OR: [{ lastSentKey: null }, { lastSentKey: { not: sentKey } }],
      subscription: { isActive: true },
    },
    include: { subscription: true },
  });

  let scheduledSent = 0;
  for (const pref of targets) {
    const result = await sendPushToDevice(pref.subscription, payload);
    if (result.ok) {
      await prisma.subscriptionPreference.update({
        where: { id: pref.id },
        data: { lastSentKey: sentKey },
      });
      scheduledSent++;
    }
  }

  return NextResponse.json({
    success: true,
    eventKey,
    sentKey,
    snoozesSent,
    scheduledSent,
  });
}
