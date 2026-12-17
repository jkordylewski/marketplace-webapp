"use client";

import { useActionState } from "react";

import { startConversation } from "@/lib/actions/messages";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function MessageSellerForm({ listingId }: { listingId: string }) {
  const [state, formAction, pending] = useActionState(
    startConversation.bind(null, listingId),
    undefined,
  );

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <Textarea
        name="body"
        aria-label="Message to seller"
        placeholder="Hi, is this still available?"
        required
        rows={3}
      />
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Sending..." : "Message seller"}
      </Button>
    </form>
  );
}
