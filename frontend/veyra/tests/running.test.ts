import { it, expect } from "vitest";
import { formatPace, runningStats } from "../src/features/training/running";
it("uses distance-weighted pace and excludes strength sessions", () => {
  const run = {
    m: 1,
    type: "Løping",
    d: "2026-12-23",
    t: "08:00",
    title: "Run",
    id: "r",
    value: 10,
    km: 1,
  };
  expect(
    runningStats([
      run,
      { ...run, km: 9, value: 45 },
      { ...run, type: "Styrke" },
      { ...run, km: 0 },
    ]),
  ).toEqual({ count: 2, minutes: 55, km: 10, pace: "5:30" });
});
it("formats fractions and empty periods", () => {
  expect(formatPace(42, 6.4)).toBe("6:34");
  expect(formatPace(30, 5)).toBe("6:00");
  expect(runningStats([]).pace).toBe("–");
});
