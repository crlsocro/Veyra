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
    target: 480,
    diff: -330,
  });
});
it("includes lunch and excludes weekends from expected work hours", () => {
  const rows = splitShift(
    +new Date("2026-12-21T08:00"),
    new Date("2026-12-21T16:00"),
  );
  expect(totals(rows, "2026-12-21", "2026-12-27", 7.5)).toEqual({
    actual: 480,
    target: 1800,
    diff: -1320,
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
import { holiday, isWorkday } from "../src/features/work/holidays";
import { nextWorkout } from "../src/features/training/progression";
it("calculates fixed and Easter-relative holidays across years", () => {
  for (const d of [
    "01-01",
    "04-02",
    "04-03",
    "04-05",
    "04-06",
    "05-01",
    "05-14",
    "05-17",
    "05-24",
    "05-25",
    "12-25",
    "12-26",
  ]) {
    expect(holiday("2026-" + d)).toBeTruthy();
    expect(isWorkday("2026-" + d)).toBe(false);
  }
  expect(isWorkday("2026-12-24")).toBe(true);
  expect(holiday("2027-05-17")).toBe("Grunnlovsdagen · Andre pinsedag");
  expect(totals([], "2027-05-01", "2027-05-31", 8).target).toBe(19 * 480);
  expect(totals([], "2026-03-30", "2026-04-05", 8).target).toBe(3 * 480);
});
it("supports disabled progression without sharing set objects", () => {
  const exercises = [{ name: "A", sets: [{ kg: 40, reps: 5 }] }];
  const copy = nextWorkout(exercises, 0);
  expect(copy).toEqual(exercises);
  expect(copy[0].sets[0]).not.toBe(exercises[0].sets[0]);
});
it("keeps work hours unchanged on an ordinary week", () => {
  expect(totals([], "2026-12-07", "2026-12-13", 8).target).toBe(2400);
});
