## Recipe annotation: per unit, not ratio (2026-12-13)

From a random 20-page audit against the editorial clean-up plan. The recipe infobox annotation on ~30 building pages printed the internal kind of the decoded recipe record — `ratio` (single-input conversions such as 1 Log → 1 Plank) — while the section above the fold speaks in per-unit language.

- `recipeLabel()`: `ratio` → `per unit`. `per cycle` and `per trade` are unchanged (already plain).
- ~30 pages affected, one line in `src/app.js`. No mechanics claims changed.
- Check: `scripts/checks/7-reader-per-unit-label.mjs`.
