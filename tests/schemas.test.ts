import { describe, expect, it } from "vitest";

import { listingSchema, loginSchema, signupSchema } from "@/lib/schemas";

describe("signupSchema", () => {
  it("accepts a valid signup", () => {
    const result = signupSchema.safeParse({
      name: "Alice",
      email: "alice@example.com",
      password: "password123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a password with no number", () => {
    const result = signupSchema.safeParse({
      name: "Alice",
      email: "alice@example.com",
      password: "passwordonly",
    });
    expect(result.success).toBe(false);
  });

  it("lowercases and trims the email", () => {
    const result = signupSchema.safeParse({
      name: "Alice",
      email: "  ALICE@Example.com  ",
      password: "password123",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe("alice@example.com");
  });
});

describe("loginSchema", () => {
  it("rejects an empty password", () => {
    const result = loginSchema.safeParse({ email: "alice@example.com", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("listingSchema", () => {
  const base = {
    title: "Nice chair",
    description: "A very nice chair, barely used.",
    priceCents: 1000,
    category: "Furniture",
    condition: "GOOD",
    location: "Oakland, CA",
    images: [],
  };

  it("accepts a valid listing", () => {
    expect(listingSchema.safeParse(base).success).toBe(true);
  });

  it("rejects a negative price", () => {
    const result = listingSchema.safeParse({ ...base, priceCents: -100 });
    expect(result.success).toBe(false);
  });

  it("rejects a non-integer price (fractional cents)", () => {
    const result = listingSchema.safeParse({ ...base, priceCents: 10.5 });
    expect(result.success).toBe(false);
  });

  it("rejects an unknown category", () => {
    const result = listingSchema.safeParse({ ...base, category: "Boats" });
    expect(result.success).toBe(false);
  });

  it("rejects a title that's too short", () => {
    const result = listingSchema.safeParse({ ...base, title: "ab" });
    expect(result.success).toBe(false);
  });
});
