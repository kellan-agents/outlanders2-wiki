## Level catalogs: em dash for unrecorded cells (2026-12-13)

Editorial clean-up review. The All-levels and campaign catalog tables narrated missing data as "Not recorded" (biome column, ~58 cells) and "Not decoded" (day limit, build/plant entries, enabled needs, ~100 cells); the same ledger-speak appeared in the level outline aside ("Objective quantities: Not decoded") and the "You start with" cell.

- `biomeCell()` and the levels catalog row print `—`, the site's existing marker for unknown in tables.
- `startSummary()` (You start with) prints `—` when a level has no recorded scenario.
- The level outline's Objective quantities aside prints `—` under the same rule.
- Heroes' "Numeric bonus" aside keeps its wording for now (leader pages are out of this batch).
- No facts changed; no cells or rows dropped. Check: `scripts/checks/2-levels-biome-dash.mjs`.
