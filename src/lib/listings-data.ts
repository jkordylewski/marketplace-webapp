import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

export type ListingFilters = {
  q?: string;
  category?: string;
  location?: string;
  minPriceCents?: number;
  maxPriceCents?: number;
};

export function getListings(filters: ListingFilters) {
  const where: Prisma.ListingWhereInput = {
    status: "ACTIVE",
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.location
      ? { location: { contains: filters.location, mode: "insensitive" } }
      : {}),
    ...(filters.q
      ? {
          OR: [
            { title: { contains: filters.q, mode: "insensitive" } },
            { description: { contains: filters.q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(filters.minPriceCents != null || filters.maxPriceCents != null
      ? {
          priceCents: {
            ...(filters.minPriceCents != null ? { gte: filters.minPriceCents } : {}),
            ...(filters.maxPriceCents != null ? { lte: filters.maxPriceCents } : {}),
          },
        }
      : {}),
  };

  return db.listing.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { owner: { select: { name: true } } },
  });
}
