"use client";

import Link from "next/link";
import { useTransition } from "react";

import { deleteListing, markListingSold } from "@/lib/actions/listings";
import { Button, buttonVariants } from "@/components/ui/button";

export function ListingOwnerActions({
  listingId,
  status,
}: {
  listingId: string;
  status: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap gap-2">
      <Link href={`/listings/${listingId}/edit`} className={buttonVariants({ variant: "outline" })}>
        Edit
      </Link>
      <Button
        variant="outline"
        disabled={isPending}
        onClick={() => startTransition(() => markListingSold(listingId))}
      >
        {status === "SOLD" ? "Mark as active" : "Mark as sold"}
      </Button>
      <Button
        variant="destructive"
        disabled={isPending}
        onClick={() => {
          if (confirm("Delete this listing? This can't be undone.")) {
            startTransition(() => deleteListing(listingId));
          }
        }}
      >
        Delete
      </Button>
    </div>
  );
}
