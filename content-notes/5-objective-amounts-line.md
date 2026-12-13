## Objectives backlinks: drop the meta line (2026-12-13)

From a random 20-page audit against the editorial clean-up plan. Every entity page with level objectives rendered `Level objectives that need X` followed by the sentence "Required amounts as set in each of N levels." before the list — the reader learns nothing they couldn't count, and the sentence breaks the "leads with the answer" rule.

- Removed the sentence from `objectiveBacklinks()`. The heading and the grouped list (campaign and story, with plain objective text) carry the content unchanged.
- ~235 pages affected, one line in `src/app.js`.
- No facts changed. Check: `scripts/checks/5-objective-amounts-line.mjs`.
