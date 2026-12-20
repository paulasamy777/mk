import { describe, expect, it } from "vitest";
import { egpToPiastres, FEES_INCLUDED_LABEL, formatCairoDateTime, formatEgpFromPiastres } from "./format";

describe("money formatting (PAY-02)", () => {
  it("shows whole pounds without decimals", () => {
    expect(formatEgpFromPiastres(1_450_000)).toBe("EGP 14,500");
  });
  it("shows piastres with two decimals", () => {
    expect(formatEgpFromPiastres(66_950)).toBe("EGP 669.50");
  });
  it("handles zero and negative amounts", () => {
    expect(formatEgpFromPiastres(0)).toBe("EGP 0");
    expect(formatEgpFromPiastres(-5_000)).toBe("-EGP 50");
  });
  it("refuses float money, which would mean a contract break", () => {
    expect(() => formatEgpFromPiastres(10.5)).toThrow();
  });
  it("converts whole pounds to integer piastres", () => {
    expect(egpToPiastres(1_000)).toBe(100_000);
    expect(egpToPiastres(669.5)).toBe(66_950);
    expect(Number.isInteger(egpToPiastres(0.1 + 0.2))).toBe(true);
  });
  it('labels every family-facing amount "Fees included" (PAY-01)', () => {
    expect(FEES_INCLUDED_LABEL).toBe("Fees included");
  });
});

describe("Cairo time (UX-04)", () => {
  it("shows deadlines in Africa/Cairo regardless of the server's zone", () => {
    expect(formatCairoDateTime("2027-03-01T21:59:00Z")).toMatch(/1 Mar 2027, 11:59\s?pm/i);
  });
});
