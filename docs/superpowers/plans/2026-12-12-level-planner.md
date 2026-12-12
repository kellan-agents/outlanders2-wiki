# Level Planner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A "What you'll build" section on every scenario level page: buildings with costs, material totals against the start stock, production runs and a build order.

**Architecture:** A pure planner (`src/planner.js`) works on plain name-keyed data and knows nothing about the site. An adapter in `src/app.js` (`plannerInput(level)`) turns a level and the site's data into that input, and `plannerSection(level)` renders the result. `scripts/compile-content.mjs` prepends `planner.js` to `dist/app.js`, so the browser and the render harness see one script, and phase 2 can bundle `planner.js` on its own.

**Tech Stack:** Plain JavaScript (no modules inside `src/`), Node ≥18 check scripts with `node:assert/strict`, the existing render harness.

**Spec:** `docs/superpowers/specs/2026-12-12-level-planner-agent-design.md` (phase 1).

## Global Constraints

- The site stays static: no new runtime dependencies, nothing new in `src/page.js`.
- `planner.js` is a plain script defining `function planLevel(input)` and helpers, with no DOM, no site globals (`D`, `B`, `R`, `W`, `DM`) and no `import`/`export`.
- Reader-page copy follows the editorial rules: game names, no hedging, no "how we checked", no internal names (the 141 internal-name sweep must still pass).
- Golden case (Cookie Loops): Stone 41, Clay 39, Brick 20, Plank 61, Log 136, Stick 61; 6 Winter Cabins; start stock Log 14 (8 + 6 salvage), Plank 4, Clay 8, Stick 87.
- The PR adds `changelog/unreleased/<pr>-level-planner.md`, `content-notes/<pr>-level-planner.md` and `scripts/checks/<pr>-level-planner.mjs`. Check the next number just before naming them (`gh api 'repos/kellan/outlanders2-wiki/issues?state=all&per_page=1' --jq '.[0].number'`, plus one). Until then use `planner` in the file names and rename at the end.
- Spoiler levels follow `content/spoilers.json`, the same as the rest of the level page (no new handling needed: the section renders inside `levelBody`).
- `npm run build && npm test` pass before every commit.

## Review Focus

1. **A good with no producer on the map** (an objective item the map can't make, or a material like Stone with no Stone Mine or Quarry): it's listed under "Not buildable on this map", the rest of the plan still renders, and there's no NaN or Infinity. Test in Task 1.
2. **Recipe loops** (Chicken Coop Egg → Egg, the Winterlands outpost's Hide ↔ Wheat/Glass trades): no infinite recursion, and the loop counts as a source. Test in Task 1.
3. **Objectives the planner doesn't cover** (ReachDay, Happiness, Concern, Extract and so on): if nothing covered remains, the section is omitted, not shown empty. Test in Task 3.
4. **Population already housed** by starting villagers and starting houses: no houses are added. Test in Task 2.
5. **Material buildings whose own costs need the same material** (the Stone Mine needs Plank and Brick; the Sawmill needs Log): the fixed-point loop converges within its cap and the totals include those costs. Test in Task 1.

---

### Task 1: Planner core (goods, material buildings, totals)

**Files:**
- Create: `src/planner.js`
- Create: `scripts/checks/planner-core.mjs` (merged into the PR's check file in Task 4)

**Interfaces:**
- Produces: `planLevel(input) -> Plan`.

  `input`:
  - `buildings`: array of `{name, cost:{[res]:n}, beds:n, heatHouse:bool, meets:[needLabel], recipe:{inputs:{[res]:n}, outputs:{[res]:n}, trade:bool}|null}`, for on-map buildings only. A recipe with no inputs, or whose inputs equal its outputs by name, is a source.
  - `start:{[res]:n}`, `startBuildings:{[name]:n}`, `villagers:n`.
  - `goals:{goods:{[res]:n}, population:n|null, buildings:{[name]:n}}`.
  - `needs:[needLabel]` (active, without Housing) and `needItems:{[needLabel]:[res]}`.

  `Plan`:
  - `buildings`: `[{name, count, why, cost:{[res]:n}}]`.
  - `materials`: `[{name, needed, start, make, runs, madeAt, runInputs:{[res]:n}}]`.
  - `order`: `[name]` and `choices:{house:name|null, needs:{[needLabel]:string}}`.
  - `unresolved`: `[res]`.
- Produces the helper `rawCost(cost, input) -> number`: the cost expanded through on-map recipes down to sources, counting 1 per source unit. Exported only as a global function; Task 2 uses it.

- [ ] **Step 1: Write the failing test** `planner-core.mjs`. It loads `src/planner.js` into a `vm` context and runs `planLevel` on a hand-written fixture that mirrors Cookie Loops' chain. The fixture has the Cookie Shop, Windmill, Trading Outpost (8 Animal Hide → 9 Wheat, `trade:true`), Trappers' Hut (no inputs → 2 Meat + 1 Animal Hide), Chicken Coop (Egg → Egg), Lumberjacks' Base, Sawmill, Clay Pit, Brickyard (8 Clay + 1 Stick → 8 Brick), Stone Mine (6 Log → 4 Stone) and Foresters' Hub, with the costs from the spec. Start stock is `{Log:14, Plank:4, Clay:8, Stick:87}`, and the goal is `{goods:{Cookie:200}}` with no needs or population. Assert:
  - The Cookie Shop has 25 runs, the Windmill 25, and the Trading Outpost 3 runs using 24 Animal Hide.
  - The Lumberjacks' Base is chosen over the Foresters' Hub.
  - Stone Mine, Brickyard, Clay Pit and Sawmill are each present once.
  - Stone `needed` = 17 (Windmill 5 + Outpost 12), Brick 20, and every `needed`/`make`/`runs` is a finite integer.
  - **Review Focus 1:** a second fixture without the Stone Mine gives `unresolved` containing `'Stone'` and still lists the Cookie Shop.
  - **Review Focus 2:** the Chicken Coop's Egg is a source (Eggs `make` = 50, `runs` = 0 or source-marked, no throw).
  - **Review Focus 5:** Plank `needed` includes the Stone Mine's 18.

- [ ] **Step 2: Run the test to make sure it fails.** Run `node scripts/checks/planner-core.mjs`. Expected: it throws because `planLevel` is not defined.

- [ ] **Step 3: Implement `planLevel(input)` and `rawCost(cost,input)` in `src/planner.js`.** The approach:
  1. Walk the goal goods through on-map recipes. Among producers, prefer a source, then a non-trade recipe, then a trade; break ties with the lower `rawCost` of the building.
  2. Round runs up per building.
  3. Then loop, at most 10 passes, until nothing new is added: sum construction costs and production inputs; for each material where `needed > start`, add that material's producer if missing; recompute runs for the material buildings, and add their run inputs to `needed`.
  4. A resource with no producer goes to `unresolved` and stops expanding.

- [ ] **Step 4: Run the test to make sure it passes.** Run `node scripts/checks/planner-core.mjs`. Expected: `PASS`.

- [ ] **Step 5: Commit** `src/planner.js scripts/checks/planner-core.mjs` with the message "Level planner core".

### Task 2: Housing, needs and build order

**Files:**
- Modify: `src/planner.js`
- Modify: `scripts/checks/planner-core.mjs`

**Interfaces:**
- Consumes: `planLevel` and `rawCost` from Task 1.
- Produces: `Plan.choices.house` and `Plan.choices.needs`, `Plan.order`, and the housing and need entries in `Plan.buildings` (their `why` reads e.g. `"beds for 20 + 1 spare, Heat"` or `"Wellness"`).

- [ ] **Step 1: Extend the test.** Add to the Task 1 fixture:
  - Winter Cabin (4 beds, `heatHouse`, 3 Stone + 3 Plank), Basic House (4 beds, 6 Log), Two-Story House (8 beds, 8 Stone + 8 Brick).
  - Communal Plaza (meets Community, 7 Plank), Open Kitchen (meets Community, 6 Stick + 8 Clay), Zen Garden (Wellness, 6 Stone), Fitness Park (Wellness, 6 Stone + 10 Plank).
  - `needs:['Food','Community','Fun','Heat','Wellness']`, `needItems:{Food:['Cookie'], Fun:['Cookie']}`, `population:20`, `villagers:8`.

  Assert:
  - 6 Winter Cabins (beds ≥ 21; Heat-giving house preferred because Heat is active).
  - Communal Plaza and Zen Garden are chosen, and no Food or Fun building is added.
  - Golden totals: Stone 41, Clay 39, Brick 20, Plank 61, Log 136, Stick 61.
  - In `order`: Lumberjacks' Base before Sawmill, Clay Pit before Brickyard, Brickyard and Sawmill before Stone Mine, and Stone Mine before Windmill.
  - **Review Focus 4:** with `startBuildings:{'Two-Story House':3}` (24 beds), no houses are added.
  - With `needs` lacking Heat, the Basic House is chosen (lowest `rawCost` per bed).

- [ ] **Step 2: Run the test to make sure it fails.** Run `node scripts/checks/planner-core.mjs`. Expected: it fails on the house count.

- [ ] **Step 3: Implement housing, needs and order in `planLevel`.** Housing and needs are added before the material loop, so their costs flow into the totals. The rules:
  - **Beds:** `beds ≥ population + 1` minus the beds of starting houses.
  - **House choice:** the Heat-giving house when Heat is active, else the lowest `rawCost / beds`.
  - **Needs:** a need is skipped when any good in the plan's outputs is in `needItems[need]`; otherwise add the lowest-`rawCost` building whose `meets` includes it.
  - **Order:** Kahn's algorithm. A building depends on the producer of each cost material whose total `needed > start`. Ties keep insertion order, with material buildings inserted first in the order Log, Clay, Brick, Plank, Stone.

- [ ] **Step 4: Run the test to make sure it passes.** Run `node scripts/checks/planner-core.mjs`. Expected: `PASS`.

- [ ] **Step 5: Commit** with the message "Level planner: housing, needs and build order".

### Task 3: Site adapter and the "What you'll build" section

**Files:**
- Modify: `scripts/compile-content.mjs` (write `dist/app.js` as `src/planner.js + '\n' + src/app.js`).
- Modify: `src/app.js`:
  - add `plannerInput(level)` and `plannerSection(level)` next to `objectiveNeedsSection`;
  - call the section right after it in `levelBody`.
- Modify: `src/style.css` only if the tables need it (reuse `.table-wrap` and the existing table styles).
- Create: `scripts/checks/planner-page.mjs`.

**Interfaces:**
- Consumes: `planLevel` (now a global in `dist/app.js`).
- Produces: `plannerInput(level) -> input` (the Task 1 shape) and `plannerSection(level) -> html` (an empty string when there are no covered goals).

- [ ] **Step 1: Write the failing test** `planner-page.mjs`. It uses the render harness on `challenges/original/cookie-loops/` and asserts that the text contains:
  - `What you'll build`;
  - `Winter Cabin ×6`;
  - a Stone row reading `41` needed and `0` start, and a Clay row reading `39` needed and `8` start;
  - `Plank` 61;
  - a `Build order:` line starting with `Lumberjacks' Base`.

  Every building in the table must link to its building page.

  **Review Focus 3:** pick a level whose objectives are all ReachDay/Happiness/Concern; it has no `What you'll build`.

- [ ] **Step 2: Run the test to make sure it fails.** Run `npm run build && node scripts/checks/planner-page.mjs`. Expected: it fails because `What you'll build` is missing.

- [ ] **Step 3: Implement the adapter.** `plannerInput(level)` maps the site data:
  - **Buildings:** the on-map buildings come from `levelOnMapIds(s)` without `isSuppressed`, plants and roads. Each one maps as follows:
    - `cost` from `construction.material_inputs`;
    - `recipe` from `cycleRecipe(b)`, with `kind:'trade'` becoming `trade:true` and taking the map variant's trade;
    - otherwise the building's `made_from` batch from `D.resources`, dropping inputs that aren't `publicly_named`;
    - `beds` from `sleep_spots`;
    - `heatHouse` from the `DM.heat_sources` records with `heated_sleep_spots`;
    - `meets` from `mapNeedParts(...).places`.
  - **Start:** the start stock comes from `startingConditions`' stockpile plus salvage refunds. Factor out the counting part if needed, without changing its output.
  - **Goals:** goods come from Have/Create/Consume objectives whose target is a resource. `population` is the largest VillagerCount/Housing target. Goal buildings come from Have objectives targeting a building.
  - **Needs:** `needs`/`needItems` come from the needs list in `levelBody` and `mapNeedParts(...).items`.

  `plannerSection` renders the following, with editorial-rules copy:
  - `<section class="rule-section" id="plan"><h2>What you'll build</h2>`;
  - a one-line summary of the choices;
  - a Building / Why / Cost table, then a Material / Needed / You start with / To make / Made at table;
  - `Build order: …`;
  - "Not buildable on this map: …" when `unresolved` is non-empty.

- [ ] **Step 4: Run the test to make sure it passes.** Run `npm run build && node scripts/checks/planner-page.mjs`. Expected: `PASS`. Then run `npm test`. Expected: all PASS, including the 141 internal-name sweep.

- [ ] **Step 5: Commit** with the message "What you'll build section on level pages".

### Task 4: Sweep, second level, PR files

**Files:**
- Create: `scripts/checks/<pr>-level-planner.mjs` (merge `planner-core.mjs` and `planner-page.mjs` into it, then delete those two).
- Create: `changelog/unreleased/<pr>-level-planner.md` and `content-notes/<pr>-level-planner.md`.

- [ ] **Step 1: Add the sweep to the check.** Render every scenario level. The section is either absent or has no `NaN`, `Infinity`, `undefined` or empty `<tbody>`. Print how many levels got a plan.
- [ ] **Step 2: Hand-check a second level.** Pick one with a building objective and no Heat. Work its totals by hand in `content-notes` and assert them in the check.
- [ ] **Step 3: Write up and run everything.** Write the changelog line (no spoiler names) and content-notes (rules, choices, golden numbers, what isn't counted: fuel, food eaten, loose piles). Run `npm run build && npm test`. Expected: all PASS.
- [ ] **Step 4: Check it in a browser.** Screenshot Cookie Loops at phone and desktop width, light and dark, using the scratchpad `shot.cjs` pattern. The tables fit without page overflow on a phone.
- [ ] **Step 5: Commit, push and open the PR** per the repo template.
