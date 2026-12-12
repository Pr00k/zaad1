import { describe, expect, it } from "vitest";
import { balanceHistory } from "../lib/balance-history";

describe("seven-day available balance", () => {
  it("includes all seven local days through today across a month boundary", () => {
    const points = balanceHistory([], 125, new Date(2026, 11, 3, 0, 15));
    expect(points.map(p => p.date)).toEqual(["2026-11-27", "2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03"]);
    expect(points.map(p => p.day.getDate())).toEqual([27, 28, 29, 30, 1, 2, 3]);
  });
  it("ends at actual vault balance and accounts for expenses and goal funding", () => {
    const points = balanceHistory([
      { date: "2026-12-12", type: "expense", amount: 10.25 },
      { date: "2026-12-11", type: "goal", amount: 20 },
      { date: "2026-12-10", type: "income", amount: 50 },
    ], 119.75, new Date(2026, 11, 12));
    expect(points.map(p => p.v)).toEqual([100, 100, 100, 100, 150, 130, 119.75]);
  });
  it("does not double count future-dated transactions already reflected in actual balance", () => {
    const points = balanceHistory([{ date: "2027-01-01", type: "expense", amount: 5 }], 95, new Date(2026, 11, 12));
    expect(points.map(p => p.v)).toEqual([95, 95, 95, 95, 95, 95, 95]);
  });
});