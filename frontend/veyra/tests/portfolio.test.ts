import { it, expect } from "vitest";
import {
  history,
  latest,
  updateDay,
  type Holding,
} from "../src/features/finance/portfolioHistory";

const stock: Holding = {
  id: "s",
  kind: "Aksje",
  name: "S",
  values: { "2026-12-01": 100, "2026-12-03": 120 },
};
const fund: Holding = {
  id: "f",
  kind: "Fond",
  name: "F",
  values: { "2026-12-02": 200, "2026-12-04": 0 },
};
it("combines staggered valuations, carrying forward missing values and retaining sales", () => {
  expect(history([stock, fund], "2026-12-04", 0).map((p) => p.value)).toEqual([
    100, 300, 320, 120,
  ]);
  expect(latest(fund, "2026-12-04")?.value).toBe(0);
});
it("replaces a daily quote, leaves skipped holdings alone and supports earlier corrections", () => {
  const result = updateDay([stock, fund], "2026-12-03", { s: 132.58 });
  expect(result[1]).toBe(fund);
  expect(history(result, "2026-12-03", 0)).toHaveLength(3);
  expect(history(result, "2026-12-03", 0).at(-1)?.value).toBe(332.58);
  expect(stock.values["2026-12-03"]).toBe(120);
});
it("starts a filtered range with the last known balance", () => {
  expect(history([stock], "2026-12-20", 7)).toEqual([
    { date: "2026-12-03", value: 120 },
  ]);
  expect(history([stock, fund], "2026-12-10", 7)).toEqual([
    { date: "2026-12-04", value: 120 },
  ]);
  expect(history([stock], "2026-12-09", 7)[0].value).toBe(120);
  expect(history([stock], "2026-12-02", 0)[0].value).toBe(100);
  expect(history([stock], "2026-12-04", 3)[0]).toEqual({
    date: "2026-12-02",
    value: 100,
  });
});
