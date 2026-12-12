# Level planner ("What you'll build")

Maintainer request (12 December 2026): a breakdown of how much Stone, Clay and other materials a level needs, starting with Cookie Loops. Phase 1 of `docs/superpowers/specs/2026-12-12-level-planner-agent-design.md` (approach C: a static planner first, then an "Ask about this level" agent that uses it). Plan: `docs/superpowers/plans/2026-12-12-level-planner.md`.

**Code.** `src/planner.js` is a plain script with no site globals (`planLevel(input)`, `rawCost`), prepended to `dist/app.js` by `scripts/compile-content.mjs`. `plannerInput(level)` in `src/app.js` turns a level into its name-keyed input; `plannerSection(level)` renders the section after "What the objectives need".

**Rules.**
- Goals: main objectives only. Have/Create/Consume/HaveInBuilding of a resource; VillagerCount as the population; Have of a building (minus those standing at the start). Other objective types (ReachDay, Happiness, Concern, Extract, GearedPercentage, Housing, UseSocialSpot) are not planned; a level with none of the covered ones gets no section (277 of 393 scenario levels get one).
- Producers: the map's buildings and plants. Picked up near trees counts as a source (Sticks). Fields, harvesters and the Orchard (fruit trees) are sources for what they yield. Trading Outpost trades are used only when nothing else on the map makes the good (Wheat on Cookie Loops). Among producers: a source first, then a non-trade recipe, then the lowest raw cost.
- Material buildings are added for any material the start stock doesn't cover, repeated until nothing new is needed (the Stone Mine needs Brick, so a Brickyard, so a Clay Pit).
- Housing: beds for the target + 1, because births need an empty crib (Houses page). A Heat-giving house when Heat is active, else the lowest raw cost per bed. Starting houses count.
- Needs: skipped when something the plan makes, or a starting building makes, meets it (Cookies for Fun); otherwise a building already standing or planned, else the cheapest one on the map.
- Runs are rounded up per building; run inputs are whole numbers.
- Start stock is the stockpile only. Salvage from dismantling decorations is **not** counted, per the maintainer: give the numbers without recycling. Loose piles whose contents are set at load are not counted.
- Not counted: food and fuel used along the way, worker time.

**Golden case (Cookie Loops, by hand).** 200 Cookies = 25 Cookie Shop batches (25 Flour, 50 Egg, 25 Stick); 25 Wheat from 3 trades of 8 Animal Hide (24 hides, Trappers' Hut). Buildings: Cookie Shop, Windmill, Trading Outpost, Trappers' Hut, Chicken Coop, Lumberjacks' Base, Sawmill, Clay Pit, Brickyard, Stone Mine, 6 Winter Cabins (21 beds, Heat), Communal Plaza, Zen Garden. Totals: Stone 41 (11 Stone Mine runs, 66 Log), Clay 39 (start 8), Brick 20 (3 runs, 24 Clay), Plank 61 (start 0), Log 140 (start 8), Stick 61 (start 87).

**Second hand check (Edgar Relapses).** Have 4 Fitness Parks; Heat off; Sawmill, Quarry and 2 Foragers' Huts standing; start Log 10, Plank 6. Fitness Parks 4 × (6 Stone + 10 Plank) = 24 Stone + 40 Plank; Communal Plaza 7 Plank (Community); Playground 9 Log (Fun); Fitness Park covers Wellness; Fruit from the Foragers' Huts covers Food. Plank 47 (start 6, 41 Sawmill runs = 41 Log); Stone 24 from the Quarry; Log 9 + 41 = 50 (start 10) from a new Lumberjacks' Base (6 Stick, picked up).

**Known limits.** Kitchens whose real inputs are step states (Open Kitchen's prepared food) show only their public inputs. Objectives listed under "Can't be built from this map's starting build list" may become buildable during play.

**Check:** `scripts/checks/143-level-planner.mjs` (fixtures, both hand-checked levels, and a sweep of every level page).
