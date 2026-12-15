import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { ListingCard } from "@/components/listing-card";
import { buttonVariants } from "@/components/ui/button";
import { db } from "@/lib/db";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const listings = await db.listing.findMany({
    where: { ownerId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">My listings</h1>
        <Link href="/listings/new" className={buttonVariants()}>
          Sell something
        </Link>
      </div>

      {listings.length === 0 ? (
        <p className="text-muted-foreground">You haven&apos;t posted anything yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
