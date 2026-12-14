## Recipe annotation: drop "ratio" entirely (2026-12-13)

From a random 20-page audit against the editorial clean-up plan. The recipe infobox annotation on ~30 building pages printed the internal kind of the decoded recipe record — `ratio` — next to quantities like `1 Flour + 2 Egg + 1 Stick → 8 Gingerbread Man`.

- First pass relabelled it `per unit`, which was wrong: the stored recipe is the natural batch the game uses (often 1→8), not per-output amounts. Second pass drops the annotation for ratio recipes; the quantities already say what the row means.
- `per cycle` and `per trade` stay, where a timed process or a trade exists (e.g. Bakery "8 Bread per cycle", Trading Outpost "per trade").
- ~30 pages affected, one line in `src/app.js`. No mechanics claims changed.
- Check: `scripts/checks/7-reader-per-unit-label.mjs` asserts no `ratio`/`per unit` annotations and that `per cycle` survives.
