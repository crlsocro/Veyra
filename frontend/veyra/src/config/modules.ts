export const names = [
  "Oversikt",
  "Trening",
  "Kosthold",
  "Arbeidstid",
  "Økonomi",
];
export const types = ["", "Styrke", "Måltid", "Arbeid", "Sparing"];
export const defaults = {
  name: "Christian",
  work: 8,
  cal: 2400,
  training: 5,
  goal: 50000,
  goalName: "Sparemål",
  monthly: 10000,
};
export type Preferences = typeof defaults;
