import { describe, expect, it } from "vitest";
import { receiptHundredths, receiptImageSchema, receiptResultSchema } from "@/lib/receipt";

describe("receipt financial safety", () => {
  it("keeps exact hundredths for decimal receipt amounts", () => {
    expect(receiptHundredths("12.34")).toBe(1234);
    expect(receiptHundredths("0.29")).toBe(29);
  });
  it("does not guess missing, negative or excess-precision amounts", () => {
    expect(receiptHundredths(null)).toBeNull();
    expect(receiptHundredths("-1")).toBeNull();
    expect(receiptHundredths("12.345")).toBeNull();
    expect(receiptHundredths("0")).toBeNull();
  });
  it("requires explicit consent before analysis", () => {
    expect(receiptImageSchema.safeParse({ image: "data:image/jpeg;base64,/9j/AA==", consent: false }).success).toBe(false);
    expect(receiptImageSchema.safeParse({ image: "data:image/jpeg;base64,/9j/AA==", consent: true }).success).toBe(true);
  });
  it("rejects remote image URLs and oversized requests", () => {
    expect(receiptImageSchema.safeParse({ image: "https://example.com/receipt.jpg", consent: true }).success).toBe(false);
    expect(receiptImageSchema.safeParse({ image: "data:image/jpeg;base64," + "A".repeat(2_800_000), consent: true }).success).toBe(false);
  });
  it("rejects impossible dates rather than shifting the purchase date", () => {
    const receipt = { amount: "12.34", merchant: "Store", date: "2026-02-30", currency: "USD", uncertain: false };
    expect(receiptResultSchema.safeParse(receipt).success).toBe(false);
    expect(receiptResultSchema.safeParse({ ...receipt, date: "2026-12-17" }).success).toBe(true);
  });
});
