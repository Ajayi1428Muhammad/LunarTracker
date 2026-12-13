-- CreateTable
CREATE TABLE "MonthStart" (
    "id" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "startDate" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'NMSC',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MonthStart_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MonthStart_createdAt_idx" ON "MonthStart"("createdAt" DESC);
