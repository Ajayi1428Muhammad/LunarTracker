import { prisma } from "@/lib/prisma";

const MAX_SNOOZE_HOURS = 24 * 30;

export async function POST(request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const endpoint = body?.endpoint;
  const delayHours =
    body?.delayHours === undefined ? 12 : Number(body.delayHours);
  const notification = body?.notification;

  if (
    typeof endpoint !== "string" ||
    endpoint.length === 0 ||
    !Number.isFinite(delayHours) ||
    delayHours <= 0 ||
    delayHours > MAX_SNOOZE_HOURS ||
    !notification ||
    typeof notification !== "object" ||
    Array.isArray(notification) ||
    typeof notification.title !== "string" ||
    typeof notification.body !== "string"
  ) {
    return Response.json(
      { error: "A valid endpoint, delayHours, and notification are required." },
      { status: 400 },
    );
  }

  try {
    const subscription = await prisma.pushSubscription.findUnique({
      where: { endpoint },
      select: { id: true },
    });

    if (!subscription) {
      return Response.json(
        { error: "Push subscription not found." },
        { status: 404 },
      );
    }

    const sendAt = new Date(Date.now() + 30 * 60 * 1000);
    const payload = {
      title: notification.title,
      body: notification.body,
      image: typeof notification.image === "string" ? notification.image : null,
      url: typeof notification.url === "string" ? notification.url : "/",
      shareUrl:
        typeof notification.shareUrl === "string"
          ? notification.shareUrl
          : "/?share=today",
    };

    await prisma.snoozedNotification.create({
      data: {
        subscriptionId: subscription.id,
        sendAt,
        payload,
      },
    });

    return Response.json({ success: true, sendAt });
  } catch (error) {
    console.error("Failed to schedule snoozed notification:", error);
    return Response.json(
      { error: "Could not schedule the snoozed notification." },
      { status: 500 },
    );
  }
}
