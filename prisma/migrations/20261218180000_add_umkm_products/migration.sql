CREATE TABLE "umkm_products" (
    "id" TEXT NOT NULL,
    "umkmId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "price" INTEGER,
    "imageUrl" TEXT,
    "isAvailable" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "umkm_products_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "umkm_products_umkmId_createdAt_idx" ON "umkm_products"("umkmId", "createdAt");

ALTER TABLE "umkm_products" ADD CONSTRAINT "umkm_products_umkmId_fkey"
    FOREIGN KEY ("umkmId") REFERENCES "umkm"("id") ON DELETE CASCADE ON UPDATE CASCADE;
