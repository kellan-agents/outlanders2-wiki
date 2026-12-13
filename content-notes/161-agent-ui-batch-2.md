# 161: UI clean-up agent batch 2

Ports kellan-agents/outlanders2-wiki PRs 4, 5 and 6 (from the agent's random 20-page audit), with edits. The agent's numbered files (4-, 5-, 6-) are replaced by this note, one changelog entry and check 161.

- **PR 4, map caption (edited).** The agent's caption, "Map redrawn from the level file. Lighter ground is higher; decorations left out.", dropped the one part a reader needs to line the map up with the game: which way it faces. It also kept a "how we drew it" phrase. Now: "Seen from above, facing the same way as the game’s camera at the start. Lighter ground is higher; decorations are left out." The placed-buildings sentence is unchanged. Checks 111 and 115 updated.
- **PR 5, objectives line (as is).** Removed "Required amounts as set in each of N levels." under "Level objectives that need X".
- **PR 6, variant labels (edited).** The agent replaced internal names with "Variant · <id>". That hid the only thing that tells the versions apart, for example which one is the Halloween building, which the section's own intro mentions. Labels now come from the internal name only where it says something plain: "Halloween version", "Older version" (names ending "old"), "Birds of Paradise" (the planter); everything else is "Other version · <id>". Names such as "zNonRecycle", "zNR" and "zFake" are not turned into claims, since what they change has not been checked.
- Fork PR 3 (gear wording) was already shipped by 159 and 160.
