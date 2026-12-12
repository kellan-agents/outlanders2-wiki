# Level planner: required only

Maintainer feedback (12 December 2026) on PR 143's Cookie Loops section: the summary ("6 Winter Cabins for housing and Heat; Cookies for Food and Fun; Communal Plaza for Community; Zen Garden for Wellness") was "almost 100% wrong". The maintainer's words: "Start from the objective, 200 cookies. Need a windmill, need a trading post, need stone, no stone on map need a stone mine. Nothing should be listed that isn't mandated by the requirements. Eg cookie loop requires population of 20, but there are multiple housing options so you can't comment on which one."

**Rules now** (`src/planner.js`):
- Only the objectives drive the plan. Villager needs are not planned at all (no Community, Fun, Wellness or Heat buildings).
- A good is produced by the one building on the map that makes it. If one is already standing, it is used. If several buildings could make it (Lumberjacks' Base or Foresters' Hub for Logs; Stone Mine or Quarry), the row shows the options, its cost is "not in the totals", and the inputs of those options aren't expanded.
- Population: one line with the beds needed (the target, no spare) and every house type on the map with beds and cost. None is chosen, and houses aren't in the totals.
- Unchanged: picked-up goods (Sticks), fields, the Orchard and harvesters as sources; standing buildings not rebuilt; runs rounded up; nothing recycled (salvage not counted).

**Cookie Loops, by hand.** 200 Cookies = 25 Cookie Shop batches (25 Flour, 50 Egg, 25 Stick); 25 Wheat = 3 trades of 8 Animal Hide (Trappers' Hut, 24 hides). Required: Cookie Shop (8 Brick, 3 Plank), Windmill (5 Stone, 15 Clay), Trading Outpost (12 Stone, 6 Plank), Trappers' Hut (4 Log, 8 Stick), Chicken Coop (9 Plank). Stone 17 has no source on the map but the Stone Mine (12 Brick, 18 Plank; 5 runs, 30 Log). Brick 20 = 3 Brickyard runs (24 Clay, 3 Stick). Clay 15 + 24 = 39, start 8, from the Clay Pit (10 Stick). Plank 3 + 6 + 9 + 18 = 36 from the Sawmill (9 Log), 36 Log. Log 4 + 9 + 36 + 30 = 79, start 8, from the Lumberjacks' Base or the Foresters' Hub (options, not counted). Stick 8 + 9 + 10 + 3 + 25 = 55, start 87. Population 20: beds for 20, from any of the five house types.

**Edgar Relapses, by hand.** Have 4 Fitness Parks: 24 Stone (standing Quarry), 40 Plank (start 6; standing Sawmill, 34 runs = 34 Log), Log 34 (start 10). The Communal Plaza and Playground PR 143 added for needs are gone.

**Older check updated:** `143-level-planner.mjs` now holds the required-only fixtures and both hand checks. **Check:** `scripts/checks/144-planner-required-only.mjs`.
