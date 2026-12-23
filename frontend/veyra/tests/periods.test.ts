import { it, expect } from "vitest";
import { splitShift } from "../src/features/work/shifts";
import { totals } from "../src/features/work/reports";
import { entriesForPeriod } from "../src/utils/entries";
import { shift, monday } from "../src/utils/dates";

it("splits a shift across midnight and the year boundary", () => {
  const rows = splitShift(
    +new Date("2026-12-31T23:00"),
    new Date("2027-01-01T01:30"),
  );
  expect(rows.map((r) => [r.d, r.value])).toEqual([
    ["2026-12-31", 60],
    ["2027-01-01", 90],
  ]);
  expect(totals(rows, "2026-12-31", "2027-01-01", 8)).toEqual({
    actual: 150,
    target: 960,
    diff: -810,
  });
});
it("includes lunch and excludes weekends from expected work hours", () => {
  const rows = splitShift(
    +new Date("2026-12-21T08:00"),
    new Date("2026-12-21T16:00"),
  );
  expect(totals(rows, "2026-12-21", "2026-12-27", 7.5)).toEqual({
    actual: 480,
    target: 2250,
    diff: -1770,
  });
});
it("uses calendar months for finance and Monday-based weeks for training", () => {
  const rows = [1, 2, 3, 4].map((m) => ({
    m,
    id: String(m),
    d: "2026-12-31",
    title: "Test",
    type: "Test",
    value: 1,
    t: "12:00",
  }));
  expect(entriesForPeriod(rows, "2027-01-01", 1)).toHaveLength(1);
  expect(entriesForPeriod(rows, "2027-01-01", 4)).toHaveLength(0);
  expect(entriesForPeriod(rows, "2026-12-01", 4)).toHaveLength(1);
  expect(shift("2026-12-31", 1, true)).toBe("2027-01-01");
  expect(monday("2027-01-01")).toBe("2026-12-28");
});
