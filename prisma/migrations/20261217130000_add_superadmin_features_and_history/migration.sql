-- CreateTable
CREATE TABLE "role_feature_access" (
    "id" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "featureKey" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "role_feature_access_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "history_categories" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "history_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "history_entries" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "year" TEXT,
    "description" TEXT NOT NULL,
    "imageUrl" TEXT,
    "evidenceUrl" TEXT,
    "evidenceDescription" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "history_entries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "role_feature_access_roleId_featureKey_key" ON "role_feature_access"("roleId", "featureKey");
CREATE INDEX "role_feature_access_featureKey_idx" ON "role_feature_access"("featureKey");
CREATE UNIQUE INDEX "history_categories_slug_key" ON "history_categories"("slug");
CREATE INDEX "history_categories_displayOrder_idx" ON "history_categories"("displayOrder");
CREATE UNIQUE INDEX "history_entries_slug_key" ON "history_entries"("slug");
CREATE INDEX "history_entries_categoryId_displayOrder_idx" ON "history_entries"("categoryId", "displayOrder");

-- AddForeignKey
ALTER TABLE "role_feature_access" ADD CONSTRAINT "role_feature_access_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "history_entries" ADD CONSTRAINT "history_entries_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "history_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
