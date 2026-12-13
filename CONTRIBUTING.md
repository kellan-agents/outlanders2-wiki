# Contribute to the Outlanders 2 guide

This is a community-maintained reference with reviewed changes. Pages are generated from data files; they are not edited directly in the browser.

## Forms

- [Report a correction](https://github.com/kellan/outlanders2-wiki/issues/new?template=content-correction.yml): something on a page is wrong or missing.
- [Gameplay observation](https://github.com/kellan/outlanders2-wiki/issues/new?template=gameplay-observation.yml): something you measured or saw in play.
- [Level hints](https://github.com/kellan/outlanders2-wiki/issues/new?template=level-strategy.yml): tips for a level.
- [Suggest a link](https://github.com/kellan/outlanders2-wiki/issues/new?template=external-link.yml): a guide, video or community on another site.
- [Answers to the information-needed list](https://github.com/kellan/outlanders2-wiki/issues/10): facts that answer a row in `docs/INFORMATION-NEEDED.md`.

Each page on the wiki also links to the right form with the page filled in.

## Report a correction

Open a [content correction](https://github.com/kellan/outlanders2-wiki/issues/new?template=content-correction.yml) form. It asks for the page, what it says now, what it should say and how you know, with optional evidence. To report something you measured or saw in play without proposing a specific text change, use the [gameplay observation](https://github.com/kellan/outlanders2-wiki/issues/new?template=gameplay-observation.yml) form; every research page links to it with the entry filled in. A screenshot of the field guide or a reproducible gameplay test is useful; give your game version and any conditions that could change the result in the evidence field. You do not need to change code to contribute.

The [GitHub repository](https://github.com/kellan/outlanders2-wiki) is public. Everyone is welcome to report corrections and contribute through issues and pull requests.

## Make an edit

1. Create a branch for one correction or closely related set of changes.
2. Find the entry with `npm run content:find -- pumpkin`, or browse the content folders. Every article page also ends with a "Suggest an edit" link that opens its JSON record in the GitHub editor, and a "Report a problem" link that starts a correction issue for that page.
3. Edit the JSON record, preserving its stable ID and source references. Add evidence for factual changes.
4. If you changed a building recipe or gameplay block, run `npm run content:derive` to refresh the stored `made_from` recipes on resources. Run `npm ci` once (it installs the search indexer), then `npm run build` and `npm test` (optional for small browser edits; the pull request checks run both).
5. Run `npm run dev` and review the changed page and its links at the local address printed by the server.
6. Open a pull request describing what changed, why, the evidence, and the checks you ran.

Node.js 18 or later is required. There are no third-party runtime packages to install.

## Where to edit

- `content/buildings/`: one building or plant per file; names, descriptions, worker limits, and linked processes.
- `content/resources/`: one resource per file; names, satisfaction fields, and provenance.
- `content/scenarios/`: one scenario per file; descriptions, objectives, day limits, build/plant lists, and need switches.
- `content/leaders/` and `content/biomes/`: one entry per file.
- `content/observations/`: one sourced claim or open question per file.
- `content/collections.json`: ordered lists of record files. Add a new record here without changing existing IDs or casually reordering entries.
- `content/reference/`: shared catalogs, recipes, source exports, and extraction metadata. Most corrections should not require editing these files.
- `src/`: page rendering, stylesheet, and document shell.
- `assets/`: game icons and gameplay evidence screenshots, copied into the site by the build.
- `dist/`: the generated site. It is not committed; `npm run build` creates it locally and the deploy workflow publishes it after a merge.

Files use stable IDs rather than titles, so renaming Pumpkin does not break its links to scenarios. Use readable names in the `name` field; preserve internal identifiers for matching records.

## Evidence and uncertainty

Use the in-game field guide for displayed names, recipes, construction requirements, and worker slots. Use scenario data for stored objectives, building lists, and need switches. Use controlled gameplay observations for actual timing, yields, consumption, and behavior. A stored value is not automatically a measured gameplay result.

Record a new claim in `content/observations/`. Each record needs an ID, target type and ID, claim, status, and evidence with a kind, game version, date, and reference. See `content/observations/clay-pit-late-start.json` for an open question. Supported statuses are `open`, `confirmed`, and `disputed`. Supported evidence kinds are `player-report`, `field-guide`, `gameplay-test`, `decoded-data`, and `official-source`.

Observation records appear in the article's research notes. They do not automatically replace gameplay facts. If a claim is confirmed, update the appropriate content field and explain how the evidence supports that change. Do not mark an observation confirmed just because it sounds plausible.

Preserve contradictions. For example, the Bakery field guide and decoded process balance differ on fuel consumption. Record both rather than silently choosing one. If a factual correction changes a decoded objective, update its validation status and retain the original evidence; do not leave a claim that the changed values match the original bytes.

For scenario needs, omitted means unspecified; it does not mean false. For crops, use the exact scenario planting list. A sandbox biome reference alone does not establish normal crop availability. Unknown values must not be replaced with zero.

Before treating a game object as a source of anything (a spawner, a workspot, a bonus), check that its GameObject is active (`m_IsActive`). The decoded JSON does not carry the flag. Version 31 had mushroom spawners on 12 trees and stick spawners on 9 fruit trees that never ran, and the wiki listed them as sources until version 32 deleted them.

The developers' patch notes and in-game text are `official-source` evidence. Cite them, and prefer them to an inference from code when both exist (the marsh slow-down was code plus a guess about a scene switch until the patch notes named it).

When a new game version changes a fact, update the checks that asserted the old fact to assert the new one, and say so in the content note. Don't keep a stale assertion alive by bending the page to fit it.

Version labels ("Added in Update N", History rows) use the game files' internal content gate, which runs ahead of the developers' public numbering (Oona's update is gate 32, "game version 29" in the patch notes). Note the public number in the content note when they differ; don't relabel.

## Sizes and distances

Write every size and distance a player would measure in **game squares**, the cells of the placement grid as the game draws them: a crop field is 1 × 1, a fruit tree 2 × 2, a Basic House 2 × 2. The stored building grid (`GridDimensionsBehaviour`) uses two units per square, so stored dimensions are halved for display; on the site this goes through `footprint()` in `src/app.js`, and a test fails if a page prints stored dimensions anywhere but the raw research notes. When a stored distance or count has not been shown to use the same grid (tree seeding range, wild-spawn density, sandbox map sizes and construction tiles), show the stored number labelled "grid units" or "stored", never as squares, and add a row to INFORMATION-NEEDED until play confirms the unit.

## Share level hints

Level pages have a Hints section: short, specific tips for that level, each with optional evidence. Use the [level hints form](https://github.com/kellan/outlanders2-wiki/issues/new?template=level-strategy.yml) (every level page links to it with the level filled in). Keep each hint to a sentence or two, and don't restate objectives the page already shows.

A maintainer then:

1. Checks every number in the hint (amounts, days, counts) against the level page: its objectives, starting stock and the What you'll build totals. A hint that disagrees with the data is still recorded, with a `disputed` note saying what the data shows; it isn't dropped or quietly corrected.
2. Adds the hint to `content/strategies/<level id>.json`. Each hint has `text`, optional `evidence`, the `issue` number it came from (or a `source` for hints the maintainers wrote), the `date` it was added, optional `game_version` and optional `disputed`.
3. Opens a pull request that closes the issue.

The page shows each hint with "From issue N" linking back to the submission, so who wrote it stays on the issue rather than being copied onto the page.

## Suggest a link

The Guides elsewhere page points at strategy guides, walkthroughs, videos, tools and communities on other sites. Use the [link form](https://github.com/kellan/outlanders2-wiki/issues/new?template=external-link.yml). A maintainer adds accepted links to `content/links.json` (`id`, `title`, `url` (https), `site`, `type` one of `guide`, `walkthrough`, `video`, `community`, `official`, `tool`, `covers`, optional `levels` by id or name, `language`, `date_checked`, `status` `needs-check` until a maintainer has looked, then `listed`, and a one-line `note`). Level pages show the links that name them. Links are community pointers and are never cited as evidence for a decoded fact; a weekly check removes dead ones. We do not list copies of this wiki, paywalled pages or advert farms.

## Spoilers and unreleased content

Use `content/spoilers.json` to place confirmed or explicitly reported unreleased content in the Spoilers section. Each entry records its target, classification, date and reason. Related content can be withheld as `related-release-unconfirmed` without asserting it is unreleased. Use the existing availability record and explain the evidence. Do not infer unreleased status merely from an unfamiliar name or presence in the game files. Keep uncertain release status distinct from spoilers.

How unreleased status is established: each prefab in the game files carries a `MinGameVersion` gate on its `SerializedKeyBehaviour`; the game hides objects whose gate exceeds the running version. `content/reference/decoded-mechanics.json` (`min_game_version.roots`) records the gate of every prefab root and the installed game version. Mark an entry `confirmed-unreleased` only when its own prefab root stores a gate above the installed version (32 against 30 in the baseline build), and cite that in the reason. A maintainer or player report alone gives `reported-unreleased`. Scenarios, biomes or seasons that only exist for gated content but carry no gate of their own stay `related-release-unconfirmed`. A gate at or below the installed version does not prove public release on every platform; the release history in `availability.json` supplies dates where known.

Do not expose spoiler names in ordinary index pages, search results, or related-entry lists. Test both the Spoilers page and the regular catalog when changing an availability record. Use a neutral issue or pull-request title when the details contain spoilers.

## Images and private information

Use only necessary evidence images, with the game version and source noted. Crop out account details and personal information. Do not upload game executables, complete asset bundles, decompiled assemblies, save games, credentials, or machine-specific logs. Game artwork and text have separate rights from the site's code; see the publication notes before adding redistributable assets.

## Before requesting review

Add a changelog fragment: a new file `changelog/unreleased/<pr-number>-<slug>.md` holding one paragraph that says what a reader will see and the page to look at, ending with the pull request number in brackets. One file per change means two pull requests never edit the same line. `npm run changelog` shows the assembled log; the maintainer runs `npm run changelog:release` after merging a batch, which moves the fragments into `changelog/<date>.md` and rewrites `CHANGELOG.md`. Reasoning and provenance go the same way: a new file `content-notes/<pr-number>-<slug>.md` (older notes stay in `CONTENT-NOTES.md`). New tests also go in their own file, `scripts/checks/<pr-number>-<slug>.mjs`, which asserts on import and is run by `scripts/check-fragments.mjs`; editing an existing assertion in place is fine, but don't append new blocks to the end of the big check scripts.

Keep the change focused. Check names, numbers, links, evidence, and spoiler classification. List unresolved questions honestly. The maintainer reviews and merges changes. A merge to `main` builds, tests and publishes the website automatically; the pull request checks run the same build and tests, so browser-only edits get feedback without a local Node install.

## Licensing and attribution

Submit original code and editorial contributions under the project’s MIT license. Only contribute material you have the right to license. Identify game-derived text, artwork and other third-party material and preserve its attribution: these are excluded from MIT. We retain game artwork and text as reference material without claiming ownership. See THIRD_PARTY_NOTICES.md for the boundary.
