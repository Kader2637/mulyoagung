ALTER TABLE "history_categories"
  ADD COLUMN "isDemoData" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "history_entries"
  ADD COLUMN "isDemoData" BOOLEAN NOT NULL DEFAULT true;

CREATE TABLE "village_officer_terms" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "periodLabel" TEXT NOT NULL,
  "startYear" INTEGER,
  "endYear" INTEGER,
  "description" TEXT NOT NULL,
  "isCurrent" BOOLEAN NOT NULL DEFAULT false,
  "isDemoData" BOOLEAN NOT NULL DEFAULT true,
  "displayOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "village_officer_terms_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "village_officer_terms_slug_key" ON "village_officer_terms"("slug");
CREATE INDEX "village_officer_terms_isCurrent_idx" ON "village_officer_terms"("isCurrent");
CREATE INDEX "village_officer_terms_displayOrder_idx" ON "village_officer_terms"("displayOrder");

CREATE TABLE "village_officials" (
  "id" TEXT NOT NULL,
  "termId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "position" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "imageUrl" TEXT,
  "evidenceUrl" TEXT,
  "evidenceDescription" TEXT,
  "isVillageHead" BOOLEAN NOT NULL DEFAULT false,
  "displayOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "village_officials_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "village_officials_termId_fkey"
    FOREIGN KEY ("termId") REFERENCES "village_officer_terms"("id")
    ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "village_officials_termId_position_key"
  ON "village_officials"("termId", "position");
CREATE INDEX "village_officials_termId_displayOrder_idx"
  ON "village_officials"("termId", "displayOrder");
