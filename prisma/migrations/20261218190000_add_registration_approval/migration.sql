ALTER TABLE "users"
  ADD COLUMN "nik" TEXT,
  ADD COLUMN "address" TEXT,
  ADD COLUMN "rt" TEXT,
  ADD COLUMN "rw" TEXT,
  ADD COLUMN "registrationStatus" TEXT NOT NULL DEFAULT 'APPROVED',
  ADD COLUMN "approvalNote" TEXT,
  ADD COLUMN "reviewedAt" TIMESTAMP(3);

CREATE UNIQUE INDEX "users_nik_key" ON "users"("nik");
