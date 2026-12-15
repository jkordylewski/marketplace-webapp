import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import { createTestListing, createTestUser, formDataFrom, resetDb } from "./helpers";

const { authMock } = vi.hoisted(() => ({ authMock: vi.fn() }));
vi.mock("@/auth", () => ({ auth: authMock }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const { sendMessage } = await import("@/lib/actions/messages");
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

describe("sendMessage authorization", () => {
  it("rejects a message from someone outside the conversation", async () => {
    const seller = await createTestUser("seller@example.com");
    const buyer = await createTestUser("buyer@example.com");
    const outsider = await createTestUser("outsider@example.com");
    const listing = await createTestListing(seller.id);

    const conversation = await db.conversation.create({
      data: { listingId: listing.id, buyerId: buyer.id, sellerId: seller.id },
    });

    authMock.mockResolvedValue(sessionFor(outsider.id));

    const result = await sendMessage(
      conversation.id,
      undefined,
      formDataFrom({ body: "Let me in on this deal" }),
    );

    expect(result?.error).toMatch(/don't have access/i);

    const messages = await db.message.findMany({ where: { conversationId: conversation.id } });
    expect(messages).toHaveLength(0);
  });

  it("lets a participant send a message", async () => {
    const seller = await createTestUser("seller2@example.com");
    const buyer = await createTestUser("buyer2@example.com");
    const listing = await createTestListing(seller.id);

    const conversation = await db.conversation.create({
      data: { listingId: listing.id, buyerId: buyer.id, sellerId: seller.id },
    });

    authMock.mockResolvedValue(sessionFor(buyer.id));

    await sendMessage(conversation.id, undefined, formDataFrom({ body: "Still available?" }));

    const messages = await db.message.findMany({ where: { conversationId: conversation.id } });
    expect(messages).toHaveLength(1);
    expect(messages[0].body).toBe("Still available?");
  });
});
