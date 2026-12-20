-- AlterTable
ALTER TABLE "news" ADD COLUMN     "hamletId" TEXT;

-- AlterTable
ALTER TABLE "village_potentials" ADD COLUMN     "hamletId" TEXT;

-- AlterTable
ALTER TABLE "village_agendas" ADD COLUMN     "hamletId" TEXT;

-- CreateTable
CREATE TABLE "hamlets" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "coverImageUrl" TEXT,
    "headName" TEXT,
    "address" TEXT,
    "location" TEXT,
    "areaHectares" DOUBLE PRECISION,
    "population" INTEGER NOT NULL DEFAULT 0,
    "householdCount" INTEGER NOT NULL DEFAULT 0,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "isDemoData" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hamlets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hamlet_statistics" (
    "id" TEXT NOT NULL,
    "hamletId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "value" INTEGER NOT NULL DEFAULT 0,
    "unit" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isDemoData" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hamlet_statistics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hamlet_gallery" (
    "id" TEXT NOT NULL,
    "hamletId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "caption" TEXT,
    "imageUrl" TEXT NOT NULL,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "isDemoData" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hamlet_gallery_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "hamlets_slug_key" ON "hamlets"("slug");

-- CreateIndex
CREATE INDEX "hamlets_isPublished_name_idx" ON "hamlets"("isPublished", "name");

-- CreateIndex
CREATE INDEX "hamlet_statistics_hamletId_displayOrder_idx" ON "hamlet_statistics"("hamletId", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "hamlet_statistics_hamletId_key_key" ON "hamlet_statistics"("hamletId", "key");

-- CreateIndex
CREATE INDEX "hamlet_gallery_hamletId_isPublished_createdAt_idx" ON "hamlet_gallery"("hamletId", "isPublished", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "hamlet_gallery_hamletId_title_key" ON "hamlet_gallery"("hamletId", "title");

-- CreateIndex
CREATE INDEX "news_hamletId_publishedAt_idx" ON "news"("hamletId", "publishedAt");

-- CreateIndex
CREATE INDEX "village_potentials_hamletId_idx" ON "village_potentials"("hamletId");

-- CreateIndex
CREATE INDEX "village_agendas_hamletId_eventDate_idx" ON "village_agendas"("hamletId", "eventDate");

-- AddForeignKey
ALTER TABLE "hamlet_statistics" ADD CONSTRAINT "hamlet_statistics_hamletId_fkey" FOREIGN KEY ("hamletId") REFERENCES "hamlets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hamlet_gallery" ADD CONSTRAINT "hamlet_gallery_hamletId_fkey" FOREIGN KEY ("hamletId") REFERENCES "hamlets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "news" ADD CONSTRAINT "news_hamletId_fkey" FOREIGN KEY ("hamletId") REFERENCES "hamlets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "village_potentials" ADD CONSTRAINT "village_potentials_hamletId_fkey" FOREIGN KEY ("hamletId") REFERENCES "hamlets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "village_agendas" ADD CONSTRAINT "village_agendas_hamletId_fkey" FOREIGN KEY ("hamletId") REFERENCES "hamlets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

