import { describe, expect, it } from "vitest";
import { slugify, formatCurrency } from "@/lib/utils";

describe("slugify", () => {
  it("produces a URL-safe, lowercase slug", () => {
    expect(slugify("Lenas 10. Geburtstag")).toBe("lenas-10-geburtstag");
  });

  it("strips accents", () => {
    expect(slugify("Käsekuchen Fest")).toBe("kasekuchen-fest");
  });
});

describe("formatCurrency", () => {
  it("formats whole euro amounts", () => {
    expect(formatCurrency(300)).toContain("300");
    expect(formatCurrency(300)).toContain("€");
  });
});
