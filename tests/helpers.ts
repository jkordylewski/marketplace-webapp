import bcrypt from "bcrypt";

import { db } from "@/lib/db";

export async function resetDb() {
  await db.message.deleteMany();
  await db.conversation.deleteMany();
  await db.favorite.deleteMany();
  await db.listing.deleteMany();
  await db.user.deleteMany();
}

export async function createTestUser(email: string) {
  return db.user.create({
    data: {
      email,
      name: email.split("@")[0],
      passwordHash: await bcrypt.hash("password123", 4),
    },
  });
}

export async function createTestListing(ownerId: string, overrides: Partial<{
  title: string;
  priceCents: number;
}> = {}) {
  return db.listing.create({
    data: {
      title: overrides.title ?? "Test listing",
      description: "A listing for tests.",
      priceCents: overrides.priceCents ?? 1000,
      category: "Other",
      condition: "GOOD",
      location: "Testville, CA",
      images: [],
      ownerId,
    },
  });
}

function formDataFrom(fields: Record<string, string>) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) formData.set(key, value);
  return formData;
}

export { formDataFrom };
