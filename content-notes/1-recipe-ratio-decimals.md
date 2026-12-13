## Recipe ratios show one decimal (2026-12-13)

First of the page-type voice PRs from the editorial clean-up review. The plan bans a reader-page ratio with more than one decimal; the site rendered `1 Stick for every 14.993 Stew` (`perUnitText`) and recipe chips as raw `fmt()` output (`0.333 Mushroom`).

- Added `fmtRatio` (one decimal, keeps integers) and used it in `perUnitText` (choice amounts, whole-ingredient counts, the "for every N" amount) and in `inlineAmounts` (quantity chips).
- Sub-1 values keep the site's two-decimal convention (`r1`); nothing else changed.
- Check 71 (trading outpost infobox) updated to expect `1.3 Glass Pane`.
- Read-only check: `scripts/checks/1-recipe-ratio-decimals.mjs` fails if a reader recipe line prints more than one decimal.
