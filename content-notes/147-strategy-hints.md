# 147: strategy template simplified to hints

The maintainer asked for the strategy template to be "something more like hints with an optional evidence field".

- **Form** (`.github/ISSUE_TEMPLATE/level-strategy.yml`, filename kept so existing links work): level, hints (one per line), optional evidence, licence. Game version, the "what this is based on" dropdown, summary, build order and pitfalls are gone; the evidence field asks for the finishing day, leader, game version or a screenshot instead.
- **Record** (`content/strategies/<level id>.json`): `hints` (each `text` plus optional `evidence`), `contributor`, `date`, optional `game_version`. Dropped `summary`, `build_order`, `pitfalls`, `status` and `source`. Without a build order the compile step no longer checks building ids; it checks each hint has text, evidence is text when present, and no other hint fields.
- **Page**: the section heading is Hints; each hint is a list item with its evidence under it; one attribution line. The draft/reviewed tag is gone: evidence now says how a hint is known, per hint.
- **The one record** (The End of the World) was rewritten as three hints from its summary, build-order notes and pitfall. Evidence is given only where the decoded objectives back the hint; the foraging-placement hint has none.
- The research repo's untested plans (`strategies/campaign-1/`) still use the old build-order shape; its README says plans copy into the wiki unchanged, which is no longer true. Left for a separate change.
