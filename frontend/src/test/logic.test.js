import { describe, expect, it } from "vitest";
import { addLine, countItems, isOrderable, MAX_QUANTITY, removeLine, resolveLines, setQuantity, subtotalCents } from "../lib/cart.js";
import { formatPrice, isLow, isSoldOut, sizeLabel, stockOf } from "../lib/money.js";
import { ALLOWED_MOVES } from "../lib/status.js";

const tee = { id: "p1", name: "Tee", priceCents: 2500, sizes: [{ size: "M", stock: 5 }, { size: "L", stock: 0 }] };

describe("price formatting", () => {
  it("shows cents as dollars", () => {
    expect(formatPrice(2500)).toBe("$25.00");
    expect(formatPrice(5)).toBe("$0.05");
    expect(formatPrice(123456)).toBe("$1,234.56");
  });
  it("labels the one size", () => {
    expect(sizeLabel("ONE")).toBe("One size");
    expect(sizeLabel("M")).toBe("M");
  });
});

describe("stock helpers", () => {
  it("reads the stock of one size", () => {
    expect(stockOf(tee, "M")).toBe(5);
    expect(stockOf(tee, "L")).toBe(0);
    expect(stockOf(tee, "XL")).toBe(0);
  });
  it("knows sold out and low", () => {
    expect(isSoldOut({ sizes: [{ size: "M", stock: 0 }] })).toBe(true);
    expect(isLow(tee)).toBe(true);
    expect(isLow({ sizes: [{ size: "M", stock: 20 }] })).toBe(false);
  });
});

describe("cart logic", () => {
  it("adds a line, and merges the same product and size", () => {
    let lines = addLine([], { product: "p1", size: "M", quantity: 1 });
    lines = addLine(lines, { product: "p1", size: "M", quantity: 2 });
    expect(lines).toEqual([{ product: "p1", size: "M", quantity: 3 }]);
  });
  it("keeps the same product in two sizes as two lines", () => {
    let lines = addLine([], { product: "p1", size: "M", quantity: 1 });
    lines = addLine(lines, { product: "p1", size: "L", quantity: 1 });
    expect(lines).toHaveLength(2);
  });
  it("never goes over the stock or the maximum", () => {
    expect(addLine([], { product: "p1", size: "M", quantity: 9 }, 3)[0].quantity).toBe(3);
    const big = addLine([{ product: "p1", size: "M", quantity: 19 }], { product: "p1", size: "M", quantity: 5 });
    expect(big[0].quantity).toBe(MAX_QUANTITY);
  });
  it("changes and removes quantities", () => {
    const lines = [{ product: "p1", size: "M", quantity: 2 }];
    expect(setQuantity(lines, "p1:M", 4)[0].quantity).toBe(4);
    expect(setQuantity(lines, "p1:M", 0)).toEqual([]);
    expect(removeLine(lines, "p1:M")).toEqual([]);
    expect(countItems([{ quantity: 2 }, { quantity: 3 }])).toBe(5);
  });
  it("finds products that are deleted, sold out or short on stock", () => {
    const lines = [
      { product: "p1", size: "M", quantity: 2 },
      { product: "p1", size: "L", quantity: 1 },
      { product: "p1", size: "M", quantity: 9 },
      { product: "gone", size: "M", quantity: 1 },
    ];
    const resolved = resolveLines(lines, { p1: tee });
    expect(resolved.map((l) => l.status)).toEqual(["ok", "soldout", "low", "gone"]);
    expect(isOrderable(resolved)).toBe(false);
    expect(isOrderable(resolveLines([lines[0]], { p1: tee }))).toBe(true);
    expect(isOrderable([])).toBe(false);
  });
  it("calculates the subtotal from fresh prices", () => {
    const resolved = resolveLines([{ product: "p1", size: "M", quantity: 3 }], { p1: tee });
    expect(subtotalCents(resolved)).toBe(7500);
  });
});

describe("order status rules", () => {
  it("allows only the moves the API allows", () => {
    expect(ALLOWED_MOVES.PENDING).toEqual(["PAID", "CANCELLED"]);
    expect(ALLOWED_MOVES.PAID).toEqual(["SHIPPED", "CANCELLED"]);
    expect(ALLOWED_MOVES.SHIPPED).toEqual([]);
    expect(ALLOWED_MOVES.CANCELLED).toEqual([]);
  });
});
