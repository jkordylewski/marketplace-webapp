"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { messageSchema } from "@/lib/schemas";

export type MessageFormState = { error: string } | undefined;

/** Starts (or reuses) the buyer's conversation thread for a listing, and posts the first message. */
export async function startConversation(
  listingId: string,
  _prevState: MessageFormState,
  formData: FormData,
): Promise<MessageFormState> {
  const session = await auth();
  if (!session?.user) {
    return { error: "You must be signed in to message a seller." };
  }

  const parsed = messageSchema.safeParse({ body: formData.get("body") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const listing = await db.listing.findUnique({ where: { id: listingId } });
  if (!listing) {
    return { error: "This listing no longer exists." };
  }
  if (listing.ownerId === session.user.id) {
    return { error: "You can't message yourself about your own listing." };
  }

  const conversation = await db.conversation.upsert({
    where: {
      listingId_buyerId: { listingId, buyerId: session.user.id },
    },
    create: {
      listingId,
      buyerId: session.user.id,
      sellerId: listing.ownerId,
    },
    update: {},
  });

  await db.message.create({
    data: {
      conversationId: conversation.id,
      senderId: session.user.id,
      body: parsed.data.body,
    },
  });

  redirect(`/messages/${conversation.id}`);
}

export async function sendMessage(
  conversationId: string,
  _prevState: MessageFormState,
  formData: FormData,
): Promise<MessageFormState> {
  const session = await auth();
  if (!session?.user) {
    return { error: "You must be signed in." };
  }

  const parsed = messageSchema.safeParse({ body: formData.get("body") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const conversation = await db.conversation.findUnique({
    where: { id: conversationId },
  });
  if (
    !conversation ||
    (conversation.buyerId !== session.user.id && conversation.sellerId !== session.user.id)
  ) {
    return { error: "You don't have access to this conversation." };
  }

  await db.message.create({
    data: {
      conversationId,
      senderId: session.user.id,
      body: parsed.data.body,
    },
  });

  revalidatePath(`/messages/${conversationId}`);
}
