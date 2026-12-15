import Image from "next/image";
import { notFound } from "next/navigation";

import { auth } from "@/auth";
import { FavoriteButton } from "@/components/favorite-button";
import { ListingOwnerActions } from "@/components/listing-owner-actions";
import { MessageSellerForm } from "@/components/message-seller-form";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/db";
import { conditionLabel, formatPrice } from "@/lib/format";

export default async function ListingPage(props: PageProps<"/listings/[id]">) {
  const { id } = await props.params;
  const session = await auth();

  const listing = await db.listing.findUnique({
    where: { id },
    include: { owner: { select: { id: true, name: true } } },
  });
  if (!listing) notFound();

  const isOwner = session?.user?.id === listing.ownerId;

  const favorite = session?.user
    ? await db.favorite.findUnique({
        where: { userId_listingId: { userId: session.user.id, listingId: id } },
      })
    : null;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-muted">
        {listing.images[0] ? (
          <Image
            src={listing.images[0]}
            alt={listing.title}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            No photo
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold">{listing.title}</h1>
            {listing.status === "SOLD" && <Badge variant="secondary">Sold</Badge>}
          </div>
          <p className="text-xl font-semibold">{formatPrice(listing.priceCents)}</p>
          <p className="text-muted-foreground">{listing.location}</p>
        </div>

        <div className="flex gap-2 text-sm text-muted-foreground">
          <Badge variant="outline">{listing.category}</Badge>
          <Badge variant="outline">{conditionLabel(listing.condition)}</Badge>
        </div>

        <p className="whitespace-pre-wrap">{listing.description}</p>

        <p className="text-sm text-muted-foreground">
          Listed by {listing.owner.name}
        </p>

        {isOwner ? (
          <ListingOwnerActions listingId={listing.id} status={listing.status} />
        ) : (
          <div className="flex flex-col gap-4">
            {session?.user && (
              <FavoriteButton listingId={listing.id} isFavorited={!!favorite} />
            )}
            {session?.user ? (
              <MessageSellerForm listingId={listing.id} />
            ) : (
              <p className="text-sm text-muted-foreground">
                Sign in to save this listing or message the seller.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
