# Veyra

Extract the ZIP first. Open the veyra directory in a terminal.

## Run the included build

With Node.js 22.12+ installed, run `node start.mjs` and open http://127.0.0.1:4173/ in your browser. Press Ctrl+C to stop. No package installation is required for this option.

## Develop

Run `npm ci` and then `npm run dev`. Open the URL printed by Vite. Use `npm run build` to type-check and rebuild dist. Serve dist at the web server root.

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
