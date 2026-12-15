import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";

export type ListingCardData = {
  id: string;
  title: string;
  priceCents: number;
  location: string;
  category: string;
  status: string;
  images: string[];
};

export function ListingCard({ listing }: { listing: ListingCardData }) {
  return (
    <Link href={`/listings/${listing.id}`}>
      <Card className="h-full overflow-hidden py-0 transition-shadow hover:shadow-md">
        <div className="relative aspect-square w-full bg-muted">
          {listing.images[0] ? (
            <Image
              src={listing.images[0]}
              alt={listing.title}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              No photo
            </div>
          )}
          {listing.status === "SOLD" && (
            <Badge variant="secondary" className="absolute top-2 left-2">
              Sold
            </Badge>
          )}
        </div>
        <CardContent className="flex flex-col gap-1 pb-4">
          <p className="truncate font-medium">{listing.title}</p>
          <p className="font-semibold">{formatPrice(listing.priceCents)}</p>
          <p className="truncate text-sm text-muted-foreground">{listing.location}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
