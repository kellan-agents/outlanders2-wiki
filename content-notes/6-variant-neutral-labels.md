## Variant rows: neutral labels, no internal names (2026-12-13)

From a random 20-page audit against the editorial clean-up plan. The "Other versions of this building" section (duplicate-ID variants, 18 buildings per the plan inventory) printed the variant's internal name and ID as the link text — e.g. `zNonRecycle Road Brick · 78175`, `zFake Watch Tower · 67671`, `Decorative Planter _base · 105698`. The debug name was the only distinguishing label because the variants share the same localization key (`Building.BrickRoad`), so the game has no display name for them.

- Link text is now `Variant · <gameobject_id>`. No internal identifier on a reader page.
- Link and ID kept — duplicates remain distinguishable; nothing removed.
- The heading and "holiday versions" explainer line are unchanged.
- Check: `scripts/checks/6-variant-neutral-labels.mjs`.
