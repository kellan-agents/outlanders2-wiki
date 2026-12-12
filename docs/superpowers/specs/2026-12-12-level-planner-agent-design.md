# Level planner and "Ask about this level" agent

Date: 12 December 2026. Status: draft for the maintainer's approval.

## Intent

A player on a level page wants to know what the level will take: "how much Stone and Clay do I need for Cookie Loops?" Today the page has every fact (start stock, build list, costs, recipes) but not the arithmetic, and working it out took a maintainer session. Every visitor should be able to get that answer on the page, and ask follow-ups.

Two phases, in this order (approach C):

1. **Level planner.** A "What you'll build" section on every level page, worked out when the site is built. No AI.
2. **Ask about this level.** A question box on level pages, answered by an AI agent whose only way to get numbers is the planner's code and the wiki's published data.

## Goals

- Answer planning questions about one level: materials, buildings, totals against the start stock, production runs, build order, what meets each need.
- Every number traceable: shown arithmetic, links to the building and resource pages it used.
- Phase 1 alone answers today's question for every visitor, free, with no hosting beyond GitHub Pages.

## Non-goals

- Strategy and tactics beyond what the data implies (layouts, timing, "best" openings).
- Questions about anything other than the level the visitor is on (phase 2 may link to other pages, but answers about one level).
- Timing and throughput (days to finish), fuel and food used up over time. The data doesn't give reliable rates.
- Accounts, saved plans, chat history.

## Anti-goals (failure even if it works)

- Made-up numbers, or numbers that disagree with the planner section on the same page.
- Anything from the private research repo, raw level files, API or CloudKit detail reaching the agent or its answers.
- A bill the maintainer didn't agree to.
- Generated-looking UI: no sparkle icons, "AI-powered" badges, chat bubbles with avatars, or marketing copy.
- Hedging or "how we checked" text on reader pages (editorial rules still apply).

## Constraints

- The site is static on GitHub Pages (`build.mjs` prerenders `src/app.js`; browsers load only `src/page.js`). Phase 1 must stay static.
- Phase 2 needs server code to hold an API key. GitHub Pages can't run it, so it lives on a separate service.
- Data available to both phases is what `dist/data/*.json` already publishes.
- Repo rules: one PR per batch with changelog, content-notes and a check script; version labels use the internal gate; spoilers follow `content/spoilers.json`.

## Approaches considered

- **A. Agent only**, behind a hosted service, with its own calculation tools. Handles free-form questions, but needs the calculation code anyway and costs money from day one.
- **B. Planner only**, static. Free and exact, but no follow-up questions.
- **C. B first, then A on top, with the planner as the agent's tools.** Chosen by the maintainer (12 December 2026): visitors get the numbers within a PR or two, and the agent can only answer with code the site already shows and tests.

## Phase 1: the planner

### What the reader sees

A section after "What the objectives need" on scenario level pages:

```
What you'll build
A plan for the objectives using this map's buildings: 6 Winter Cabins for
housing, and Cookies for Fun.

Building            Why                         Cost
Cookie Shop         makes Cookie                8 Brick, 3 Plank
Windmill            makes Flour                 5 Stone, 15 Clay
Trading Outpost     trades Animal Hide → Wheat  12 Stone, 6 Plank
…
Winter Cabin ×6     beds for 20 + 1 spare, Heat 18 Stone, 18 Plank

Material   Needed   You start with   To make      Made at
Stone      41       0                41 (11 runs) Stone Mine, 66 Log
Clay       39       8                31           Clay Pit
Brick      20       0                20 (3 runs)  Brickyard, 24 Clay
Plank      61       4 (salvage)      57           Sawmill, 57 Log
Log        136      14               122          Lumberjacks' Base
Stick      61       87               —

Build order: Lumberjacks' Base, Sawmill, Clay Pit, Brickyard, Stone Mine,
then the rest.
```

Golden case: Cookie Loops gives 41 Stone and 39 Clay (worked by hand on 12 December 2026).

### Rules

1. **Goods the objectives need.** Have, Create *and Consume* resource objectives (today's section skips Consume). Expand through recipes with `expandNeeds`. Change: when a resource's only crop or harvester isn't on this map, fall back to a Trading Outpost trade the map offers (Wheat on Cookie Loops comes from 8 Animal Hide → 9 Wheat). Round each building's runs up to whole batches.
2. **Production buildings.** One of each building the chain uses. Then add the material buildings needed to make every construction material not covered by the start stock: Lumberjacks' Base, Sawmill, Clay Pit, Brickyard, Stone Mine (or whatever the map offers for each). Repeat until nothing new is needed, since the Stone Mine needs Brick, so Brickyard, so Clay Pit.
3. **Building objectives.** "Have N of a building" adds N of it.
4. **Housing.** For a Population objective: beds ≥ target + 1, because births need an empty crib (see the Houses and Babies pages). Pick the house with the lowest raw-material cost per bed among those on the map. Where Heat is active, prefer one that gives Heat (Winter Cabin). Count starting houses.
5. **Needs.** For each need active on the map: skip it if a good the plan already makes meets it (Cookies → Fun). Otherwise add the cheapest building on the map that meets it, by raw-material cost.
6. **Totals.** Sum construction costs and production inputs. Subtract the start stock: stockpile, salvage refunds, and starting buildings. Turn what's left into runs of the material buildings, and add those inputs (Logs for Planks and Stone) to the Log total.
7. **Build order.** Topological: a building comes after the buildings that make its construction materials; ties keep chain order.
8. **"Cost" for choosing.** Raw-material cost: Logs after expanding Plank/Stone/Brick/Clay through their recipes. One function, used everywhere a choice is made.

The one-line plan summary names every choice the rules made (house type, which need sources). Loose piles whose contents are set at load aren't counted, and the page already says so.

### Where the code lives

A pure module (for example `src/planner.js`): input is a level record plus the data tables; output is a plain object (buildings, totals, runs, order, choices). `app.js` renders it. The same module is what phase 2 runs. No DOM, no globals.

### Testing

- `scripts/checks/<pr>-level-planner.mjs`: Cookie Loops golden numbers.
- A hand-checked second level with a different shape (a Have-building objective, a level with no Heat).
- A sweep: every scenario level renders the section without NaN, zero-cost loops or empty tables, or omits it cleanly.

## Phase 2: Ask about this level

### What the visitor sees

At the end of a level page:

```
Ask about this level
[ How much Stone if I use Two-Story Houses?        ] [Ask]
```

The answer appears under the box: short prose, then the planner's table for the variant, with links. One line under the box: "Answers are worked out from this wiki's data." No chat history beyond the current page view. The answer is in the page's language.

### How it works

- A Cloudflare Worker (or equivalent) at its own hostname holds the API key and exposes one endpoint: question + level id + language → answer.
- The Worker bundles `planner.js` and a copy of `dist/data/*.json` from the same deploy, so its numbers always match the page.
- The agent is a Claude model with tools only: `plan_level(level, options)` (house type, need sources, extra buildings, target overrides), `get_building`, `get_resource`, `get_level`. Its system prompt limits it to planning questions about the given level, every number from a tool result, and saying plainly when the data doesn't cover something.
- The page's Ask box is static HTML plus a few lines in `page.js` that POST to the Worker.

### Limits

- Cloudflare Turnstile on the box (no visible CAPTCHA for most people).
- Per-visitor rate limit, and a daily question cap across the whole site.
- A monthly spend limit set on the API account, plus the Worker's own counter. When a limit is hit, the box says it's busy and to try tomorrow.

### Testing

An eval set of about 20 questions with answers the planner can produce (Cookie Loops Stone and Clay, house variants, a need question, an off-topic question it must decline). Run it before each deploy of the Worker.

## Decided by the maintainer

- Approach C (planner first, agent on top). 12 December 2026.
- For every visitor, not just the maintainer.
- Scope: planning questions about the level being viewed.

## Left to the builder

- Exact section wording and table layout, within the editorial rules.
- Module boundaries inside `planner.js`, and the tie-break details of "cheapest".
- Which Claude model, checked against current pricing at build time (a small model is likely enough, since the tools do the arithmetic).
- Worker framework details, and the prompt wording.

## Open (the maintainer's)

See the questions sent with this draft: the spend cap, where the Worker runs, and whether questions are kept.
