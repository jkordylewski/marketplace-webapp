import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import { createTestListing, createTestUser, formDataFrom, resetDb } from "./helpers";

const { authMock } = vi.hoisted(() => ({ authMock: vi.fn() }));
vi.mock("@/auth", () => ({ auth: authMock }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const { deleteListing, markListingSold, updateListing } = await import("@/lib/actions/listings");
const { db } = await import("@/lib/db");

function sessionFor(userId: string) {
  return { user: { id: userId, email: "x@example.com", name: "X" } };
}

beforeEach(async () => {
  await resetDb();
  authMock.mockReset();
});

afterAll(async () => {
  await resetDb();
  await db.$disconnect();
});

describe("updateListing authorization", () => {
  it("rejects an update from a non-owner", async () => {
    const owner = await createTestUser("owner@example.com");
    const intruder = await createTestUser("intruder@example.com");
    const listing = await createTestListing(owner.id);

    authMock.mockResolvedValue(sessionFor(intruder.id));

    const result = await updateListing(
      listing.id,
      undefined,
      formDataFrom({
        title: "Hacked title",
        description: "Hacked description here.",
        price: "5.00",
        category: "Other",
        condition: "GOOD",
        location: "Nowhere",
      }),
    );

    expect(result?.error).toMatch(/can't edit/i);

    const unchanged = await db.listing.findUnique({ where: { id: listing.id } });
    expect(unchanged?.title).toBe("Test listing");
  });

  it("rejects an update when signed out", async () => {
    const owner = await createTestUser("owner2@example.com");
    const listing = await createTestListing(owner.id);

    authMock.mockResolvedValue(null);

    const result = await updateListing(listing.id, undefined, formDataFrom({}));
    expect(result?.error).toMatch(/signed in/i);
  });
});

describe("deleteListing / markListingSold authorization", () => {
  it("throws when a non-owner tries to delete", async () => {
    const owner = await createTestUser("owner3@example.com");
    const intruder = await createTestUser("intruder3@example.com");
    const listing = await createTestListing(owner.id);

    authMock.mockResolvedValue(sessionFor(intruder.id));

    await expect(deleteListing(listing.id)).rejects.toThrow(/can't delete/i);

    const stillThere = await db.listing.findUnique({ where: { id: listing.id } });
    expect(stillThere).not.toBeNull();
  });

  it("throws when a non-owner tries to mark sold", async () => {
    const owner = await createTestUser("owner4@example.com");
    const intruder = await createTestUser("intruder4@example.com");
    const listing = await createTestListing(owner.id);

    authMock.mockResolvedValue(sessionFor(intruder.id));

    await expect(markListingSold(listing.id)).rejects.toThrow(/can't update/i);
  });

  it("lets the owner toggle sold status", async () => {
    const owner = await createTestUser("owner5@example.com");
    const listing = await createTestListing(owner.id);

    authMock.mockResolvedValue(sessionFor(owner.id));

    await markListingSold(listing.id);
    const updated = await db.listing.findUnique({ where: { id: listing.id } });
    expect(updated?.status).toBe("SOLD");
  });
});
