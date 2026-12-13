-- CreateTable
CREATE TABLE "PushSubscription" (
    "id" TEXT NOT NULL,
    "isActve" BOOLEAN NOT NULL DEFAULT true,
    "endpoint" TEXT NOT NULL,
    "p265dh" TEXT NOT NULL,
    "auth" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "timeZone" TEXT NOT NULL DEFAULT 'Africa/Lagos',

    CONSTRAINT "PushSubscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SubscriptionPreference" (
    "id" TEXT NOT NULL,
    "eventKey" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL,
    "lastSentKey" TEXT,
    "subscriptionId" TEXT NOT NULL,

    CONSTRAINT "SubscriptionPreference_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PushSubscription_endpoint_key" ON "PushSubscription"("endpoint");

-- CreateIndex
CREATE INDEX "SubscriptionPreference_eventKey_enabled_idx" ON "SubscriptionPreference"("eventKey", "enabled");

-- CreateIndex
CREATE UNIQUE INDEX "SubscriptionPreference_subscriptionId_eventKey_key" ON "SubscriptionPreference"("subscriptionId", "eventKey");

-- AddForeignKey
ALTER TABLE "SubscriptionPreference" ADD CONSTRAINT "SubscriptionPreference_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "PushSubscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;
