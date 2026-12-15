import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { ListingCard } from "@/components/listing-card";
import { db } from "@/lib/db";

export default async function FavoritesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const favorites = await db.favorite.findMany({
    where: { userId: session.user.id },
    include: { listing: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">Favorites</h1>
      {favorites.length === 0 ? (
        <p className="text-muted-foreground">You haven&apos;t saved anything yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {favorites.map(({ listing }) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
