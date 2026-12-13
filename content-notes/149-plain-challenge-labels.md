# 149: plain labels on challenge pages

The maintainer saw "Ran live · in the archive" on Cookie Loops and said it reads like AI writing (the slop-review guidance: labels about our process or the game's internal state, not the player's task).

- **Head tag**: removed on challenge pages. The page sits under Challenges and its context line already gives the first run and next run.
- **Levels table** (Availability column): live challenges show "Released", the same plain word other rows build on.
- **"Downloaded challenge" tag** in the intro: removed. How we got the level is research detail; the Sources & research notes page keeps the capture date.
- **Intro**: "Cookie Loops is a Original challenge. It first ran on Friday 12 Dec 2025 and comes back every 364 days." repeated the context line's date and had the wrong article. Now "Cookie Loops is an Original challenge. It comes back every 364 days."
- **Context line**: "next run Running now, until …" became "running now, until …"; otherwise "next run 26 Oct 2027 (in 318 days)" as before. The browser refresh in `src/page.js` follows the same rule (`data-inline`). The Next run table column is unchanged.
- Not changed here: "Objectives are worded as the game shows them…" under every level's objectives is also a note about method; left for the maintainer to decide.
