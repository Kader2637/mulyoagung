-- AlterTable
ALTER TABLE "village_locations" ADD COLUMN     "categoryId" TEXT,
ADD COLUMN     "operatingHours" TEXT,
ADD COLUMN     "photoUrl" TEXT;

-- CreateTable
CREATE TABLE "location_categories" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "color" TEXT NOT NULL DEFAULT '#176B45',
    "icon" TEXT NOT NULL DEFAULT 'MapPin',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "location_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "village_boundaries" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'DESA',
    "geojson" JSONB NOT NULL,
    "strokeColor" TEXT NOT NULL DEFAULT '#176B45',
    "fillColor" TEXT NOT NULL DEFAULT '#20A36A',
    "fillOpacity" DOUBLE PRECISION NOT NULL DEFAULT 0.16,
    "isOfficial" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "village_boundaries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "location_categories_code_key" ON "location_categories"("code");

-- AddForeignKey
ALTER TABLE "village_locations" ADD CONSTRAINT "village_locations_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "location_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
