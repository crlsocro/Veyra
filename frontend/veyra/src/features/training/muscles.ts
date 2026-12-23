import type { Exercise } from "../../types/entry";
export const labels = {
  quads: "Forside lår",
  glutes: "Sete",
  hamstrings: "Bakside lår",
  inner: "Innside lår",
  calves: "Legger",
  core: "Mage",
  lower: "Korsrygg",
  back: "Øvre rygg",
  traps: "Nakke / trapes",
  chest: "Bryst",
  shoulders: "Skuldre",
  biceps: "Biceps",
  triceps: "Triceps",
  forearms: "Underarmer",
};
export type MuscleGroup = keyof typeof labels;
export type Targets = { primary: MuscleGroup[]; secondary: MuscleGroup[] };
type Rule = [string, RegExp, MuscleGroup[], MuscleGroup[]];
const rules: Rule[] = [
  [
    "Bulgarsk splittknebøy",
    /splitt? ?(squat|knebøy)|bulgarsk|utfall|lunges?|step ups?/,
    ["quads", "glutes"],
    ["inner", "core"],
  ],
  [
    "Knebøy",
    /kneb[oø]y|kneböj|squat|frontbøy/,
    ["quads", "glutes"],
    ["inner", "core", "lower"],
  ],
  [
    "Beinpress",
    /beinpress|benpress|leg press|leggpress/,
    ["quads", "glutes"],
    ["inner"],
  ],
  ["Leg extension", /leg extension|låreks?tensjon|knestrekk/, ["quads"], []],
  [
    "Lårcurl",
    /lårcurl|leg curl|hamstring curl|nordic ham/,
    ["hamstrings"],
    ["calves"],
  ],
  [
    "Hip thrust",
    /hip thrust|glute bridge|seteløft|hoftehev|kickback med bein/,
    ["glutes"],
    ["hamstrings", "core"],
  ],
  [
    "Rumensk markløft",
    /rumensk|romanian|\brdl\b|strakmark|stiff leg/,
    ["hamstrings", "glutes"],
    ["lower", "forearms"],
  ],
  [
    "Markløft",
    /markløft|deadlift|markloft/,
    ["glutes", "hamstrings", "quads"],
    ["lower", "back", "forearms", "core"],
  ],
  ["Tåhev", /tåhev|calf raise/, ["calves"], []],
  ["Adduksjon", /adduksjon|adduct/, ["inner"], []],
  [
    "Benkpress",
    /benkpress|benk press|bench press|benchpress|push ?up|armheving|brystpress|chest press/,
    ["chest"],
    ["shoulders", "triceps"],
  ],
  ["Brystflyes", /flyes|chest fly|pec deck/, ["chest"], ["shoulders"]],
  [
    "Skulderpress",
    /skulderpress|militærpress|overhead press|shoulder press|\bohp\b/,
    ["shoulders"],
    ["triceps", "core"],
  ],
  [
    "Sidehev",
    /sidehev|lateral raise|fronthev|reverse fly/,
    ["shoulders"],
    ["traps"],
  ],
  [
    "Nedtrekk",
    /nedtrekk|pull ?up|chin ?up|pull ?down|kroppshev/,
    ["back"],
    ["biceps", "forearms"],
  ],
  [
    "Roing",
    /roing|\brows?\b|kabelroing/,
    ["back"],
    ["biceps", "shoulders", "traps"],
  ],
  ["Bicepscurl", /bicep|curl/, ["biceps"], ["forearms"]],
  ["Dips", /\bdips?\b/, ["triceps", "chest"], ["shoulders"]],
  ["Tricepspress", /tricep|push ?down|skullcrusher/, ["triceps"], []],
  [
    "Planke",
    /plank|crunch|sit ?up|beinhev|leg raise|magehjul|ab wheel/,
    ["core"],
    [],
  ],
  ["Rygghev", /rygghev|back extension/, ["lower"], ["glutes", "hamstrings"]],
  ["Shrugs", /shrug|skuldertrekk/, ["traps"], []],
];
export const exerciseNames = rules.map((rule) => rule[0]);
export function targets(ex: Exercise): Targets {
  if (ex.muscles) return ex.muscles;
  const name = ex.name
    .toLowerCase()
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const rule = rules.find(([, pattern]) => pattern.test(name));
  return rule
    ? { primary: rule[2], secondary: rule[3] }
    : { primary: [], secondary: [] };
}
export function combined(exercises: Exercise[]): Targets {
  const groups = exercises.map(targets);
  const primary = [...new Set(groups.flatMap((g) => g.primary))];
  const secondary = [...new Set(groups.flatMap((g) => g.secondary))].filter(
    (m) => !primary.includes(m),
  );
  return { primary, secondary };
}
