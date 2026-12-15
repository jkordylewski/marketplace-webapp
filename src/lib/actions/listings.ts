"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { listingSchema } from "@/lib/schemas";
import { uploadListingImage } from "@/lib/storage";

export type ListingFormState = { error: string } | undefined;

async function parseListingForm(formData: FormData) {
  const imageFiles = formData
    .getAll("images")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  const imageUrls = await Promise.all(imageFiles.map(uploadListingImage));

  const dollars = Number(formData.get("price"));
  const priceCents = Number.isFinite(dollars) ? Math.round(dollars * 100) : NaN;

  return listingSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    priceCents,
    category: formData.get("category"),
    condition: formData.get("condition"),
    location: formData.get("location"),
    images: imageUrls,
  });
}

export async function createListing(
  _prevState: ListingFormState,
  formData: FormData,
): Promise<ListingFormState> {
  const session = await auth();
  if (!session?.user) {
    return { error: "You must be signed in." };
  }

  const parsed = await parseListingForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const listing = await db.listing.create({
    data: { ...parsed.data, ownerId: session.user.id },
  });

  revalidatePath("/");
  redirect(`/listings/${listing.id}`);
}

export async function updateListing(
  listingId: string,
  _prevState: ListingFormState,
  formData: FormData,
): Promise<ListingFormState> {
  const session = await auth();
  if (!session?.user) {
    return { error: "You must be signed in." };
  }

  const existing = await db.listing.findUnique({ where: { id: listingId } });
  if (!existing || existing.ownerId !== session.user.id) {
    return { error: "You can't edit this listing." };
  }

  const parsed = await parseListingForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  // Keep existing images if no new ones were uploaded.
  const images = parsed.data.images.length > 0 ? parsed.data.images : existing.images;

  await db.listing.update({
    where: { id: listingId },
    data: { ...parsed.data, images },
  });

  revalidatePath("/");
  revalidatePath(`/listings/${listingId}`);
  redirect(`/listings/${listingId}`);
}

export async function deleteListing(listingId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("You must be signed in.");

  const existing = await db.listing.findUnique({ where: { id: listingId } });
  if (!existing || existing.ownerId !== session.user.id) {
    throw new Error("You can't delete this listing.");
  }

  await db.listing.delete({ where: { id: listingId } });

  revalidatePath("/");
  redirect("/dashboard");
}

export async function markListingSold(listingId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("You must be signed in.");

  const existing = await db.listing.findUnique({ where: { id: listingId } });
  if (!existing || existing.ownerId !== session.user.id) {
    throw new Error("You can't update this listing.");
  }

  await db.listing.update({
    where: { id: listingId },
    data: { status: existing.status === "SOLD" ? "ACTIVE" : "SOLD" },
  });

  revalidatePath("/");
  revalidatePath(`/listings/${listingId}`);
  revalidatePath("/dashboard");
}

export async function toggleFavorite(listingId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("You must be signed in.");

  const existing = await db.favorite.findUnique({
    where: { userId_listingId: { userId: session.user.id, listingId } },
  });

  if (existing) {
    await db.favorite.delete({ where: { id: existing.id } });
  } else {
    await db.favorite.create({
      data: { userId: session.user.id, listingId },
    });
  }

  revalidatePath("/");
  revalidatePath(`/listings/${listingId}`);
  revalidatePath("/favorites");
}
