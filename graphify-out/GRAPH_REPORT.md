# Graph Report - budgeter-web  (2026-12-18)

## Corpus Check
- 55 files · ~136,830 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 696 nodes · 2448 edges · 18 communities (16 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.62)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d2dcace7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sheets.ts
- ledger.ts
- PlannedScreen.tsx
- MacrosScreen.tsx
- ExpenseScreen.tsx
- client.ts
- MonthBar.tsx
- Budgeter Web
- state.ts
- dependencies
- expo
- core.test.ts
- Tutorials and how-to guides
- Reference
- troubleshooting.md
- ref_node_assert
- AGENTS.md
- tsconfig.json

## God Nodes (most connected - your core abstractions)
1. `money()` - 40 edges
2. `useAppState()` - 38 edges
3. `todayIso()` - 36 edges
4. `currency()` - 34 edges
5. `useNav()` - 31 edges
6. `periodOf()` - 29 edges
7. `parseMoney()` - 28 edges
8. `snapshot` - 28 edges
9. `ExpenseScreen()` - 28 edges
10. `plain()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `App()` --calls--> `finishOpenRouter()`  [EXTRACTED]
  App.tsx → src/ai/openrouter.ts
- `App()` --calls--> `startSync()`  [EXTRACTED]
  App.tsx → src/sync/sheets.ts
- `renewOnTap()` --calls--> `queueSync()`  [EXTRACTED]
  App.tsx → src/sync/sheets.ts
- `Root()` --calls--> `todayIso()`  [EXTRACTED]
  App.tsx → src/core/budget.ts
- `Root()` --calls--> `syncDatePaid()`  [EXTRACTED]
  App.tsx → src/data/actions.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Shared date budget on Firebase** — readme_date_budget, readme_firebase_project, readme_datebudget_site, readme_firebase_api_key [EXTRACTED 0.90]
- **Cross-device sync of Budgeter data** — readme_google_sheets_sync, readme_sync_tab, readme_records_sync_format, readme_last_change_wins [EXTRACTED 0.90]

## Communities (18 total, 2 thin omitted)

### Community 0 - "sheets.ts"
Cohesion: 0.18
Nodes (23): personLabel(), addTab(), append(), batchUpdate(), col(), createSpreadsheet(), existingTabs(), findSpreadsheet() (+15 more)

### Community 1 - "ledger.ts"
Cohesion: 0.06
Nodes (100): addDays(), clamp(), Day, daysBetween(), DaySpend, epochDay(), fromEpochDay(), inPeriod() (+92 more)

### Community 2 - "PlannedScreen.tsx"
Cohesion: 0.09
Nodes (58): todayIso(), div(), money(), parseMoney(), plain(), buyNow(), deletePlanned(), savePlanned() (+50 more)

### Community 3 - "MacrosScreen.tsx"
Cohesion: 0.06
Nodes (69): Ai, chat(), http(), models(), parse(), Preset, PRESETS, Provider (+61 more)

### Community 4 - "ExpenseScreen.tsx"
Cohesion: 0.06
Nodes (105): App(), BottomBar(), renewOnTap(), Root(), ScanningOverlay(), SideBar(), TABS, Toolbar() (+97 more)

### Community 5 - "client.ts"
Cohesion: 0.08
Nodes (47): keyOf(), db(), key(), Secrets, addTx(), api(), Budget, create() (+39 more)

### Community 6 - "MonthBar.tsx"
Cohesion: 0.23
Nodes (14): DEFAULT_CATEGORIES, alertColor(), barTotal(), CategoryColors, freeAndTarget(), MONTH_BLOCKS, MonthBar(), monthBlocks() (+6 more)

### Community 7 - "Budgeter Web"
Cohesion: 0.07
Nodes (29): Continuous Native Generation, EAS build, submit, update, Expo dev commands (install, lint, tsc, doctor), Fetch versioned Expo docs, do not trust training data, Expo / React Native mobile app guidance, Expo Router navigation (src/app), Budgeter Android app, Budgeter Web (+21 more)

### Community 8 - "state.ts"
Cohesion: 0.09
Nodes (46): finishSetup(), saveTripCost(), state(), txn(), canon(), Categories, encodeRecord(), mergeRemote() (+38 more)

### Community 9 - "dependencies"
Cohesion: 0.05
Nodes (37): expo, expo-font, @expo/metro-runtime, expo-status-bar, dependencies, expo, expo-font, @expo/metro-runtime (+29 more)

### Community 10 - "expo"
Cohesion: 0.07
Nodes (26): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, expo, android (+18 more)

### Community 11 - "core.test.ts"
Cohesion: 0.07
Nodes (43): ref_node_test, validDate(), allocate(), convert(), decimal(), DIGITS, roundHalfUp(), symbol() (+35 more)

### Community 12 - "Tutorials and how-to guides"
Cohesion: 0.22
Nodes (8): How to add an AI key, How to plan a trip, How to run it yourself, How to scan a receipt, How to split a bill, How to sync with the phone app, Tutorial: your first month, Tutorials and how-to guides

### Community 13 - "Reference"
Cohesion: 0.25
Nodes (7): AI provider API, Environment variables, Reference, Scripts, Source layout, State model, Sync record format

### Community 16 - "AGENTS.md"
Cohesion: 0.33
Nodes (5): Building with EAS, Commands, Expo has changed — do not trust your training data, Navigation & Routing, Rules

### Community 18 - "tsconfig.json"
Cohesion: 0.40
Nodes (4): expo/tsconfig.base, compilerOptions, strict, extends

## Knowledge Gaps
- **137 isolated node(s):** `TABS`, `name`, `slug`, `version`, `orientation` (+132 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `PictureButtons()` connect `ExpenseScreen.tsx` to `dependencies`, `PlannedScreen.tsx`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Why does `react` connect `dependencies` to `ExpenseScreen.tsx`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **What connects `TABS`, `name`, `slug` to the rest of the system?**
  _137 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ledger.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0597778169634985 - nodes in this community are weakly interconnected._
- **Should `PlannedScreen.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09322033898305085 - nodes in this community are weakly interconnected._
- **Should `MacrosScreen.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0560126582278481 - nodes in this community are weakly interconnected._
- **Should `ExpenseScreen.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05690285869123425 - nodes in this community are weakly interconnected._