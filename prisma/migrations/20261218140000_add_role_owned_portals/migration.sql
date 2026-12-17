ALTER TABLE "umkm" ADD COLUMN "ownerId" TEXT;
CREATE UNIQUE INDEX "umkm_ownerId_key" ON "umkm"("ownerId");
ALTER TABLE "umkm" ADD CONSTRAINT "umkm_ownerId_fkey"
  FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "complaints" ADD COLUMN "reporterUserId" TEXT;
CREATE INDEX "complaints_reporterUserId_idx" ON "complaints"("reporterUserId");
ALTER TABLE "complaints" ADD CONSTRAINT "complaints_reporterUserId_fkey"
  FOREIGN KEY ("reporterUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "service_requests" ADD COLUMN "applicantUserId" TEXT;
CREATE INDEX "service_requests_applicantUserId_idx" ON "service_requests"("applicantUserId");
ALTER TABLE "service_requests" ADD CONSTRAINT "service_requests_applicantUserId_fkey"
  FOREIGN KEY ("applicantUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
