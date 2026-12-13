# 159: UI clean-up agent batch 1 (ratios, level-table dashes, gear wording)

Ported from the UI clean-up agent's fork (kellan-agents/outlanders2-wiki PRs 1–3), at the maintainer's request on 13 December, into one wiki PR. The agent's commits are cherry-picked with `-x`; its per-PR changelog, note and check files (numbered 1 and 2 in the fork's own sequence) are folded into this PR's 159 files. Reviewed by building each PR and running its checks.

## Recipe ratios show one decimal (fork PR 1)

The editorial plan bans a reader-page ratio with more than one decimal; pages rendered `1 Stick for every 14.993 Stew` (`perUnitText`) and recipe chips as raw `fmt()` output (`0.333 Mushroom`).

- `fmtRatio` (one decimal, integers unchanged) is used in `perUnitText` (choice amounts, whole-ingredient counts, the "for every N" amount) and `inlineAmounts` (quantity chips). Sub-1 chip amounts round to one decimal too (`0.3 Mushroom`); the fork's note said they kept two decimals, which isn't what the code does.
- Checked across the whole built site: no amount rounds to 0, and no amount is large enough to lose `fmt()`'s thousands separator.
- Check 71 updated to expect `1.3 Glass Pane`.

## Level tables: a dash for unknown cells (fork PR 2)

The all-levels and campaign tables narrated missing data as "Not recorded" (biome, about 58 cells) and "Not decoded" (day limit, build list, needs, about 100 cells); the level outline aside and "You start with" did the same.

- `biomeCell()`, the levels row, `startSummary()` and the outline aside print `—`, the site's marker for unknown in tables.
- Added in the port: the day-limit cell's "Not set" (a scenario with no stored limit) is a dash too.
- Leader pages' "Numeric bonus" aside is unchanged (out of this batch).

## Gear wording (fork PR 3)

Gear rows read "raises base Fun (stored value 79; how it applies is unverified)". The fork shortened this to "(79; unconfirmed)", which leaves a bare number; the port makes it "raises base Fun by 79 (unconfirmed)". The fork PR had no changelog, note or check; they're included here.
