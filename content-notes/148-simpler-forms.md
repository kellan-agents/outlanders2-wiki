# 148: simpler contribution forms

After 147 turned the strategy form into hints, the maintainer agreed the other forms were overly complicated and asked for all three to be simplified in one PR.

- **Content correction** (9 fields, 6 required → 6 fields, 4 required): dropped "What kind of page" (the page address says it), "Game version" (prefilled with the out-of-date 30 (254)) and "What remains uncertain". The optional Evidence field now asks for the game version and anything the reporter is unsure of. The page-link prefill (`page`) is unchanged.
- **Gameplay observation** (10 fields, 8 required → 5 fields, 4 required with the licence): dropped "Kind" (repeats "What it is about"), "Confidence" (repeats "How you know"), "Date observed" (the issue's own date), required "Conditions" and "Game version". Conditions, game version and screenshots go in the optional Evidence field. The prefill (`target`) is unchanged.
- **Suggest a link**: "What it covers" and "Levels" are one optional field, keeping the `levels` id so the level pages' prefill still works. The maintainer still splits it into `covers` and `levels` in `content/links.json`.
- No game version is prefilled anywhere now, so the forms can't go out of date with a release.
