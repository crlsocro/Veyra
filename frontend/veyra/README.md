# Veyra

## GitHub Pages

Create an empty GitHub repository and select Settings → Pages → Build and deployment → Source → GitHub Actions. Open a terminal in the extracted directory containing package.json and .github. Replace YOUR-USERNAME and the repository name as needed.

```sh
git init -b main
git add .
git commit -m "Deploy Veyra"
git remote add origin https://github.com/YOUR-USERNAME/veyra.git
git push -u origin main
```

Find the deployment URL in Actions → Deploy Veyra. If you enabled Pages after the first push, use Run workflow on main. Later pushes to main run the tests and rebuild automatically. Only dist is deployed. Vite emits relative asset paths for both project pages and root sites.

The hosted interface is public by default. Never commit exports or credentials. Browser data stays local to the hosting origin. Other sites on the same origin share browser storage. Use a dedicated origin for personal data. Existing data from other origins will not migrate automatically.
Extract the ZIP first. Open the veyra directory in a terminal.

## Run the included build

With Node.js 22.12+ installed, run `node start.mjs` and open http://127.0.0.1:4173/ in your browser. Press Ctrl+C to stop. No package installation is required for this option.

## Develop

Run `npm ci` and then `npm run dev`. Open the URL printed by Vite. Use `npm run build` to type-check and rebuild dist. Serve dist with a static web server.

## Data

Entries are saved in browser local storage for the exact origin used. The hosted site, local build and Vite dev server have separate data. This download includes sample data only. Remove it under Innstillinger → Fjern eksempeldata. Export your entries under Innstillinger → Eksporter data (JSON).

The label reader uses bundled OCR files. Meal estimates from ordinary food photos require a supported on-device browser model. Check estimates before saving.

## Project structure

| Path | Responsibility |
| --- | --- |
| src/main.tsx | Load global styles and mount React |
| src/App.tsx | Compose the layout, provider, page and dialog |
| src/layout | Navigation, page header, module layout and footer |
| src/components | Reusable cards, chart, entry list, badge, progress meter and dialog |
| src/features/dashboard | Overview and recent activity |
| src/features/entries | Shared form for creating and editing entries |
| src/features/training | Weekly training summary |
| src/features/nutrition | Meal summary, photo input and image recognition hook |
| src/features/work | Work timer UI, shift splitting and reports |
| src/features/finance | Savings goal, monthly totals and transaction history |
| src/features/settings | Preference editing, demo removal and export |
| src/context, src/hooks | React state, navigation and persistence lifecycle |
| src/services/storage.ts | Load, persist and export the veyra2 snapshot |
| src/config, src/types, src/data | Defaults, entry schema and demo records |
| src/utils | Date formatting, period filters and aggregations |
| src/styles | Global styles split by responsibility, imported in order by index.css |
| tests | Vitest component and calculation tests |

### Making changes

For a new report, change the calculations in src/features/work/reports.ts and the display in WorkReport.tsx. Test the calculations in tests/periods.test.ts.

For a new field, update src/types/entry.ts, src/features/entries/EntryForm.tsx and any relevant summary or list. Keep existing records readable by making new fields optional or migrating them in loadSnapshot. The persisted keys m, d and t identify the module, date and time. The storage key remains veyra2.

Run `npm test` for regression tests, `npm run typecheck` for TypeScript checks and `npm run format` for formatting.

## Strength progression and holidays

Under Trening, choose Legg til and Styrke. Give each routine a distinct name. Add exercises and one row per set. Select Gjenta økt on your next session to copy the latest saved workout with that name through the selected date. The suggested weight for each weighted set equals its last saved weight plus the increment in Innstillinger → Trening. Reps stay the same. Zero weight stays zero. Edit any suggested value before saving. Old notes remain accessible and can be supplemented with structured sets.

The work calendar uses Norwegian national holidays, with Easter-relative dates calculated locally. Holidays and weekends have zero expected hours. Manual holiday shifts and holiday timer starts are blocked. When a timer crosses midnight, holiday portions are excluded when saving. Historical records are retained. Christmas Eve and New Year's Eve use the normal weekday schedule.

## Nutrition, measurements and running

Enter total grams per meal. Protein and carbohydrate count as 4 kcal/g and fat as 9 kcal/g. Empty fields count as zero when macros are active. Clearing all fields restores calorie-only entry. Meal photos still estimate calories only. Daily macro totals exclude meals without macro data.

Height is stored in centimetres and body weight in kilograms by local date. The latest weight on or before the selected date pre-fills the form. Saving on the same date replaces that day's weight. BMI is calculated from the current height and weight.

Running summaries include the selected week, month and all records. Average pace is total running time divided by total distance, rounded to the nearest second per kilometre. Remove demo records in settings to see personal totals only.

## Muscle map

Trening → Muskelkart shows the latest structured strength session up to the selected date or a squat example. Choose the whole workout or one exercise. Blue shows main groups and purple shows supporting groups. These are general estimates, not measured activation. Edit the selection under Tilpass muskelgrupper for variations or unrecognized names. Changing an exercise name resets its mapping. Custom choices carry over when repeating a workout.

Body polygons adapted from react-body-highlighter 2.0.5 (MIT, © 2020 GV79). See public/body-map-LICENSE.txt.

## Stocks and funds

Open Økonomi → Aksjer og fond. Add a holding with its total NOK market value and date. Oppdater verdier saves all entered balances together. A new value on the same date replaces the previous one. Leave a field blank to keep its previous value or enter zero after selling the entire position. Use the pencil to rename a holding, correct historical values, or delete records.

The portfolio chart uses the latest recorded value of each holding on each update date. The time range ends today, independently of the monthly income and expense selector. Changes include trading and new cash. They do not represent investment returns. No market quotes are downloaded. Holdings are stored locally with the other records and included in the JSON export.
