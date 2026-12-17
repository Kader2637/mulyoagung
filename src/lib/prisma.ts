import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const existing = globalForPrisma.prisma;
const hasLatestModels =
  existing &&
  typeof existing.villageBoundary === "object" &&
  typeof existing.locationCategory === "object" &&
  typeof existing.villageLocation === "object" &&
  typeof existing.villageAgenda === "object" &&
  typeof existing.villageGalleryItem === "object" &&
  typeof existing.villageTimelineItem === "object" &&
  typeof existing.heroSlide === "object" &&
  typeof existing.roleFeatureAccess === "object" &&
  typeof existing.historyCategory === "object" &&
  typeof existing.historyEntry === "object" &&
  typeof existing.villageOfficerTerm === "object" &&
  typeof existing.villageOfficial === "object";

export const prisma = hasLatestModels
  ? existing
  : new PrismaClient({
      ...(process.env.VERCEL === "1" && process.env.DATABASE_URL_POOLED
        ? {
            datasources: {
              db: { url: process.env.DATABASE_URL_POOLED },
            },
          }
        : {}),
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
