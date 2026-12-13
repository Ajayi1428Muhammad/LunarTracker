-- CreateTable
CREATE TABLE "SnoozedNotification" (
    "id" TEXT NOT NULL,
    "subscriptionId" TEXT NOT NULL,
    "sendAt" TIMESTAMP(3) NOT NULL,
    "payload" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SnoozedNotification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SnoozedNotification_sendAt_idx" ON "SnoozedNotification"("sendAt");

-- AddForeignKey
ALTER TABLE "SnoozedNotification" ADD CONSTRAINT "SnoozedNotification_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "PushSubscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;
