import { prisma } from "@/lib/prisma";

const EVENT_KEYS = [
  "EVENING_TRANSITION",
  "MORNING_REMINDER",
  "SULTAN_SIGHTING",
];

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

  const { endpoint, keys } = body ?? {};
  if (
    typeof endpoint !== "string" ||
    endpoint.length === 0 ||
    typeof keys?.p256dh !== "string" ||
    keys.p256dh.length === 0 ||
    typeof keys?.auth !== "string" ||
    keys.auth.length === 0
  ) {
    return Response.json(
      { error: "A push endpoint, p256dh key, and auth key are required." },
      { status: 400 },
    );
  }

  try {
    const subscription = await prisma.pushSubscription.upsert({
      where: { endpoint },
      update: {
        p256dh: keys.p256dh,
        auth: keys.auth,
        isActive: true,
      },
      create: {
        endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth,
        isActive: true,
        preferences: {
          create: EVENT_KEYS.map((eventKey) => ({
            eventKey,
            enabled: true,
          })),
        },
      },
      include: { preferences: true },
    });

    return Response.json({
      success: true,
      subscriptionId: subscription.id,
      preferences: subscription.preferences,
    });
  } catch (error) {
    console.error("Failed to save push subscription:", error);
    return Response.json(
      { error: "Could not save the push subscription." },
      { status: 500 },
    );
  }
}
