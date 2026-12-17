import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const existing = globalForPrisma.prisma;
const hasLatestModels =
  existing &&
  "villageBoundary" in existing &&
  "locationCategory" in existing &&
  "villageAgenda" in existing &&
  "villageGalleryItem" in existing &&
  "villageTimelineItem" in existing &&
  "heroSlide" in existing;

export const prisma = hasLatestModels
  ? existing
  : new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
