import { describe, expect, it } from "vitest";

import { conditionLabel, formatPrice } from "@/lib/format";

describe("formatPrice", () => {
  it("formats cents as dollars", () => {
    expect(formatPrice(1000)).toBe("$10.00");
  });

  it("shows 'Free' for zero", () => {
    expect(formatPrice(0)).toBe("Free");
  });

  it("formats fractional cents correctly", () => {
    expect(formatPrice(1050)).toBe("$10.50");
  });
});

describe("conditionLabel", () => {
  it("maps known conditions to friendly labels", () => {
    expect(conditionLabel("LIKE_NEW")).toBe("Like new");
    expect(conditionLabel("GOOD")).toBe("Good");
  });

  it("falls back to the raw value for unknown conditions", () => {
    expect(conditionLabel("MYSTERY")).toBe("MYSTERY");
  });
});
