"use client";

import { Heart } from "lucide-react";
import { useTransition } from "react";

import { toggleFavorite } from "@/lib/actions/listings";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FavoriteButton({
  listingId,
  isFavorited,
}: {
  listingId: string;
  isFavorited: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      disabled={isPending}
      onClick={() => startTransition(() => toggleFavorite(listingId))}
    >
      <Heart className={cn("size-4", isFavorited && "fill-current")} />
      {isFavorited ? "Saved" : "Save"}
    </Button>
  );
}
